/**
 * Renders the videos registered in entry.tsx: each composition to an MP4,
 * each still (a video's cover) to a PNG, in tmp/video/. tmp/ is not
 * committed; the MP4 goes to LinkedIn, its source stays here.
 *
 *   npm run video                         every video
 *   npm run video -- the-missing-test-suite   one, and its cover
 *
 * The renderer lives in this directory's own package.json, so the site's
 * deploys don't install it; `npm run video` installs it first. Remotion
 * downloads a headless Chrome on the first run; BROWSER_EXECUTABLE points it
 * at one already installed instead.
 */

import { readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { getCompositions, renderMedia, renderStill } from '@remotion/renderer';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const OUT = join(ROOT, 'tmp/video');

// The compositions import the site's remotion and React. The renderer must be
// the same version of Remotion, and the bundle must hold one copy of each.
const version = async (dir, name) => JSON.parse(await readFile(join(dir, 'node_modules', name, 'package.json'), 'utf8')).version;
const [site, renderer] = await Promise.all([version(ROOT, 'remotion'), version(HERE, '@remotion/renderer')]);
if (site !== renderer) {
  throw new Error(`The site has remotion ${site}, scripts/video has @remotion/renderer ${renderer}: pin scripts/video/package.json to ${site}.`);
}
const SHARED = ['remotion', 'react', 'react-dom'];
const fromSite = (key) => SHARED.some((name) => key === name || key.startsWith(`${name}/`));

const serveUrl = await bundle({
  entryPoint: join(HERE, 'entry.tsx'),
  webpackOverride: (config) => {
    const alias = { ...config.resolve?.alias };
    for (const key of [...Object.keys(alias), ...SHARED]) {
      // A key ending in $ matches only the bare name.
      const name = key.replace(/\$$/, '');
      if (fromSite(name)) alias[key] = join(ROOT, 'node_modules', name);
    }
    return { ...config, resolve: { ...config.resolve, alias } };
  },
});

const browserExecutable = process.env.BROWSER_EXECUTABLE || null;
const only = process.argv[2];
const all = await getCompositions(serveUrl, { browserExecutable });
const chosen = all.filter(({ id }) => !only || id === only || id === `${only}-cover`);
if (!chosen.length) throw new Error(`No video "${only}"; there are: ${all.map(({ id }) => id).join(', ')}`);

for (const composition of chosen) {
  const still = composition.durationInFrames === 1;
  const output = join(OUT, `${composition.id}.${still ? 'png' : 'mp4'}`);
  if (still) {
    await renderStill({ composition, serveUrl, output, browserExecutable });
  } else {
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 17,
      pixelFormat: 'yuv420p',
      outputLocation: output,
      browserExecutable,
      onProgress: ({ progress }) => process.stdout.write(`\r${composition.id}: ${Math.round(progress * 100)}%`),
    });
    process.stdout.write('\n');
  }
  const seconds = still ? '' : `, ${(composition.durationInFrames / composition.fps).toFixed(1)}s`;
  console.log(`${relative(ROOT, output)} (${composition.width}×${composition.height}${seconds})`);
}
