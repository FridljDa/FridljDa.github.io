/**
 * Renders a short, captioned video of a talk from its live deck, for LinkedIn.
 *
 *   node scripts/talk-video/render.mjs <slug> [base-url]
 *
 * The cut is src/content/adaptations/video/<slug>.yaml: which states of the
 * deck at /post/<slug>/presentation to show, in order, each with a caption
 * (see AGENTS.md there). Start the dev server first (default base URL
 * http://localhost:4321); ffmpeg must be on the PATH.
 *
 * Each shot is one state of the deck, clicked to as in the talk, in a 4:5
 * frame (frame.html) with its caption above the slide. The motion of each
 * click, the deck's own fades and flights, is captured in slow motion and
 * played back at speed, so it looks as it does live. Writes
 * tmp/talk-video/<slug>.mp4 and a cover image next to it; tmp/ is not
 * committed (the video goes to LinkedIn, the cut stays here).
 */

import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { chromium } from 'playwright';

const HERE = dirname(fileURLToPath(import.meta.url));
const FPS = 30;
// The frame is 1080×1350 CSS pixels, rendered at twice that and scaled down.
const WIDTH = 1080;
const HEIGHT = 1350;
const SCALE = 2;
// While a click's motion plays, animations run at this rate, so the
// screenshots, which take a while each, come close enough together.
const SLOW = 0.08;
// Seconds of a click's motion to capture, at most.
const MAX_MOTION = 2.5;
// A shot stays up long enough to read its caption: this long, plus a second
// per this many characters.
const MIN_SHOT = 2.6;
const LEAD = 1;
const READ_PER_SECOND = 17;

const slug = process.argv[2];
const base = process.argv[3] ?? 'http://localhost:4321';
if (!slug) {
  console.error('Usage: node scripts/talk-video/render.mjs <slug> [base-url]');
  process.exit(1);
}

const cut = yaml.load(await readFile(`src/content/adaptations/video/${slug}.yaml`, 'utf8'));
const out = resolve('tmp/talk-video', slug);
await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'frames'), { recursive: true });
await mkdir(join(out, 'seq'), { recursive: true });

/** The deck's URL hash for a shot: its slide, after `step` clicks on it. */
const hash = ({ slide, step = 0 }) => (step ? `#/${slide}/0/${step - 1}` : `#/${slide}`);
const duration = (shot) =>
  shot.seconds ?? Math.max(MIN_SHOT, LEAD + [...(shot.caption ?? '').trim()].length / READ_PER_SECOND);

// CHROMIUM_PATH: a Chromium to use instead of Playwright's own.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SCALE });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Animation.enable');

// The frame is served from the deck's origin, so the deck runs in the same
// process and the slow motion reaches its animations too.
const frameUrl = new URL('/__talk-video-frame', base).href;
await page.route(frameUrl, async (route) =>
  route.fulfill({ contentType: 'text/html', body: await readFile(join(HERE, 'frame.html'), 'utf8') }),
);
await page.goto(frameUrl);
await page.evaluate(({ title, author }) => {
  document.getElementById('title').textContent = title;
  document.getElementById('author').textContent = author;
}, cut);

const shots = cut.shots;
const iframe = await page.$('#deck');
await iframe.evaluate((el, src) => (el.src = src), new URL(`/post/${slug}/presentation${hash(shots[0])}`, base).href);
const deck = await iframe.contentFrame();
await deck.waitForSelector('.reveal.ready');
await deck.waitForLoadState('networkidle');
// No controls, and a white page under the slides, so two slides crossfading
// don't dip into the deck's dark background.
await deck.addStyleTag({
  content: `
    .reveal .controls, .reveal .progress, .reveal .slide-number, astro-dev-toolbar { display: none !important; }
    body.live { background: #fff; }`,
});

// What the video words differently from the talk.
const unmatched = await deck.evaluate((replace) => {
  const counts = replace.map(() => 0);
  const walker = document.createTreeWalker(document.querySelector('.reveal .slides'), NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    replace.forEach(({ text, with: by }, i) => {
      if (node.nodeValue.includes(text)) {
        node.nodeValue = node.nodeValue.replaceAll(text, by);
        counts[i]++;
      }
    });
  }
  return replace.filter((_, i) => !counts[i]).map(({ text }) => text);
}, cut.replace ?? []);
if (unmatched.length) throw new Error(`Not on any slide, so not replaced: ${unmatched.join('; ')}`);
await page.evaluate(() => document.fonts.ready);
await deck.evaluate(() => document.fonts.ready);

// The slide's box in the deck, to scale it to the frame's screen.
const slideBox = await deck.evaluate(() => {
  const r = document.querySelector('.reveal .slides').getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width };
});

/** Points the camera at `focus` ([x, y, width] in slide pixels, 16:9). */
const aim = (focus = [0, 0, 1280], animate = true) =>
  page.evaluate(
    ({ box, focus: [x, y, width], animate, screen }) => {
      const k = box.width / 1280;
      const s = screen / (width * k);
      const el = document.getElementById('deck');
      el.style.transition = animate ? '' : 'none';
      el.style.transform = `scale(${s}) translate(${-(box.x + x * k)}px, ${-(box.y + y * k)}px)`;
    },
    { box: slideBox, focus, animate, screen: WIDTH },
  );

/** Fades the caption over to `text`. */
const say = (text, animate = true) =>
  page.evaluate(
    ({ text, animate }) => {
      const [a, b] = document.querySelectorAll('.caption');
      const current = document.querySelector('.caption.on');
      const next = current === a ? b : a;
      for (const el of [a, b]) el.style.transition = animate ? '' : 'none';
      next.textContent = text;
      current?.classList.remove('on');
      next.classList.add('on');
    },
    { text: text.trim(), animate },
  );

const moving = () =>
  page.evaluate(() =>
    [document, document.getElementById('deck').contentDocument].some((doc) =>
      doc.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime !== Infinity),
    ),
  );

const capture = async (file) => {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true });
  await writeFile(join(out, 'frames', file), Buffer.from(data, 'base64'));
  return file;
};

/** Fails if the slide on screen doesn't show `shows`, or shows a word the video must not. */
async function check(shot, i) {
  const text = await deck.evaluate(() => document.querySelector('.reveal .slides section.present').innerText);
  const said = [text, shot.caption ?? '', cut.title, cut.author].join('\n');
  if (shot.shows && !text.includes(shot.shows)) {
    throw new Error(`Shot ${i + 1} (${hash(shot)}) should show "${shot.shows}"; the deck changed?`);
  }
  for (const word of cut.forbid ?? []) {
    if (said.includes(word)) throw new Error(`Shot ${i + 1} (${hash(shot)}) shows "${word}"`);
  }
}

// Each shot: the frames of its click's motion, each with its time into the
// shot, then a still that holds until the shot ends.
const takes = [];
for (const [i, shot] of shots.entries()) {
  const frames = [];
  if (i === 0) {
    await say(shot.caption, false);
    await aim(shot.focus, false);
  } else {
    await cdp.send('Animation.setPlaybackRate', { playbackRate: SLOW });
    const start = performance.now();
    if (shot.caption) await say(shot.caption);
    await aim(shot.focus);
    await deck.evaluate((h) => (location.hash = h), hash(shot));
    for (let j = 0; ; j++) {
      const t = ((performance.now() - start) / 1000) * SLOW;
      frames.push({ t, file: await capture(`${i}-${String(j).padStart(4, '0')}.png`) });
      if (t > MAX_MOTION || (t > 0.3 && !(await moving()))) break;
    }
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
  }
  await page.waitForTimeout(300);
  await check(shot, i);
  const still = await capture(`${i}-still.png`);
  takes.push({ frames, still, seconds: duration(shot) });
  console.log(`shot ${i + 1}/${shots.length} ${hash(shot)}: ${duration(shot).toFixed(1)}s, ${frames.length} motion frames`);
}
await browser.close();

// Resample to a steady frame rate: each output frame shows the latest capture
// at its time.
let n = 0;
for (const { frames, still, seconds } of takes) {
  const count = Math.round(seconds * FPS);
  for (let k = 0; k < count; k++, n++) {
    const t = k / FPS;
    // Once the motion is over, the still, which is the same picture.
    const file = !frames.length || t >= frames.at(-1).t ? still : (frames.findLast((f) => f.t <= t) ?? frames[0]).file;
    const link = join(out, 'seq', `${String(n).padStart(5, '0')}.png`);
    await symlink(relative(dirname(link), join(out, 'frames', file)), link);
  }
}
const total = n / FPS;

const video = `${out}.mp4`;
// A thin bar along the bottom fills up as the video plays.
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-framerate', String(FPS), '-i', join(out, 'seq', '%05d.png'),
  '-f', 'lavfi', '-i', `color=c=0x2563eb:s=${WIDTH}x8:r=${FPS}`,
  '-filter_complex',
  `[0:v]scale=${WIDTH}:${HEIGHT}:flags=lanczos[v];[v][1:v]overlay=x='-w+w*t/${total}':y=H-h:shortest=1,format=yuv420p`,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-profile:v', 'high',
  '-r', String(FPS), '-movflags', '+faststart', video,
], { stdio: 'inherit' });
// The first shot's still, for LinkedIn's custom thumbnail.
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error', '-i', join(out, 'frames', takes[0].still),
  '-vf', `scale=${WIDTH}:${HEIGHT}:flags=lanczos`, `${out}-cover.png`,
]);
console.log(`${relative(process.cwd(), video)}: ${total.toFixed(1)}s, ${shots.length} shots`);
