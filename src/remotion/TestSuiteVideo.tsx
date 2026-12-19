/**
 * The Missing Test Suite as a short video for LinkedIn: 1080×1350 (4:5), about
 * a minute, drawn for a phone held upright. One idea per scene, a caption over
 * each, and every label large enough to read in the feed, which the talk's
 * slides, made for a projector, are not.
 *
 * 1. A dark factory runs on its test suite; on my project, the test suite was
 *    the support staff.
 * 2. One ticket, the posts' invented example: the draft, the expert's
 *    rejection, and the two rules nobody had written down in their comment.
 * 3. The loop every day: ShadowLoop, sped up.
 * 4. The bottleneck moves from my coding to the experts.
 * 5. What follows.
 *
 * Evals and CI stay out: they are the easy part, and the post covers them.
 * Rendered with `npm run video` (scripts/video/); the MP4 is uploaded to
 * LinkedIn, not committed. Like the figures, every frame is a function of
 * the frame number.
 */
import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Easing, Freeze, interpolateColors, spring, useCurrentFrame } from 'remotion';
import { ArrowMarker } from '../components/map-parts';
import { Bottle, EXIT, GATE_W, Gate, MINE, PIPE, TICKET, X } from '../components/BottleneckStage';
import { LAYOUTS, SHADOW_LOOP_BEATS, SHADOW_LOOP_FRAMES, ShadowLoop } from './ShadowLoop';
import { Agent, Comment, Developer, Envelope, Evals, Experts, FPS, Grade, Me, Reply, color, lerp, progress } from './shared';

const W = 1080;
const H = 1350;
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, system-ui, sans-serif`;
/** Where a scene is drawn: the full width, under the caption. */
const STAGE = { top: 356, height: 944 };

// Beats, in frames from the start of their scene.
const FACTORY = { frames: 270, define: 90, staff: 180 };
const TICKET_BEATS = { frames: 420, draft: 90, verdict: 210, comment: 300 };
// The loop plays faster than in the post, where it has a paragraph to itself.
const LOOP_SPEED = 1.4;
const LOOP = { frames: Math.ceil(SHADOW_LOOP_FRAMES / LOOP_SPEED) };
const loopBeat = (frame: number) => Math.round(frame / LOOP_SPEED);
const BOTTLENECK = { frames: 270, move: 120 };
const CLOSE = { frames: 225, advice: 105 };
/** Frames one scene fades out and the next fades in over, through white. */
const FADE = 16;

const pop = (frame: number, at: number) => (frame < at ? 0 : spring({ frame: frame - at, fps: FPS, config: { damping: 14, mass: 0.6 } }));
const rise = (t: number, by = 18): CSSProperties => ({ opacity: t, transform: `translateY(${(1 - t) * by}px)` });

/* Scene 1: the dark factory, and whose verdict ran mine. */

function FactoryScene({ frame }: { frame: number }) {
  const show = (at: number) => progress(frame, at, at + 10);
  const draw = (at: number) => progress(frame, at, at + 12);
  // The lights go on: the tests give way to the support staff.
  const staff = progress(frame, FACTORY.staff + 6, FACTORY.staff + 22);
  const box = interpolateColors(staff, [0, 1], ['#1f2937', '#f1f5f9']);
  const flow = -frame * 1.6;
  const Text = ({ y, children, muted = false, opacity = 1 }: { y: number; children: ReactNode; muted?: boolean; opacity?: number }) => (
    <text x={540} y={y} textAnchor="middle" fontSize={muted ? 30 : 36} fontWeight={muted ? 500 : 600} fill={color(muted ? 'muted' : 'text')} opacity={opacity}>
      {children}
    </text>
  );
  const Arrow = ({ y1, y2, t }: { y1: number; y2: number; t: number }) => (
    <line x1={540} x2={540} y1={y1} y2={lerp(y1, y2, t)} stroke={color('node-border')} strokeWidth={4} markerEnd={t > 0.95 ? 'url(#video-arrow)' : undefined} opacity={t > 0 ? 1 : 0} />
  );
  const loop = { fill: 'none', stroke: color('ok'), strokeWidth: 5, strokeDasharray: '16 12', strokeDashoffset: flow, markerEnd: 'url(#video-loop)' };
  return (
    <svg viewBox={`0 0 ${W} ${STAGE.height}`} width={W} height={STAGE.height} style={{ display: 'block' }}>
      <defs>
        <ArrowMarker id="video-arrow" />
        <marker id="video-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={color('ok')} />
        </marker>
      </defs>

      {/* In: the spec. */}
      <g style={rise(show(8))}>
        <Reply x={540} y={80} scale={3.2} stroke={color('added')} />
        <Text y={166}>Spec</Text>
      </g>
      <Arrow y1={190} y2={262} t={draw(18)} />

      {/* The factory, lights out: a coding agent and its tests in a loop. */}
      <g opacity={show(26)}>
        <rect x={200} y={280} width={680} height={320} rx={36} fill={box} stroke={color('edge')} strokeWidth={3 * staff} />
        <Agent x={380} y={440} scale={2.8} typing={progress(frame, 36, 66)} />
        <g opacity={1 - staff}>
          <Evals x={700} y={440} scale={2.8} />
        </g>
        <g transform={`translate(700 446) scale(${pop(frame, FACTORY.staff + 6)}) translate(-700 -446)`}>
          <Experts x={700} y={446} scale={2.6} />
        </g>
        <g opacity={show(40)}>
          <path d="M470,360 Q540,300 610,360" {...loop} />
          <path d="M610,520 Q540,580 470,520" {...loop} />
        </g>
      </g>
      <Text y={646} muted opacity={show(74)}>
        Nobody reads the code
      </Text>

      {/* Out: tested code. */}
      <Arrow y1={672} y2={742} t={draw(52)} />
      <Grade x={540} y={800} ok r={46 * pop(frame, 62)} />
      <Text y={892} opacity={show(66)}>
        Tested code
      </Text>
    </svg>
  );
}

/* Scene 2: one ticket in the review tool. */

const amber = `color-mix(in srgb, ${color('warn')} 40%, transparent)`;

/** A rule nobody had written down, marked as the caption names it. */
const Mark = ({ t, children }: { t: number; children: ReactNode }) => (
  <span
    style={{
      backgroundImage: `linear-gradient(${amber}, ${amber})`,
      backgroundSize: `${t * 100}% 100%`,
      backgroundRepeat: 'no-repeat',
      boxDecorationBreak: 'clone',
      WebkitBoxDecorationBreak: 'clone',
      borderRadius: 6,
      padding: '0 4px',
      margin: '0 -4px',
    }}
  >
    {children}
  </span>
);

const Section = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: color('muted'), marginBottom: 14 }}>
    {children}
  </div>
);

/** A message in the review screen: its icon, who wrote it, and the text. */
const Message = ({ icon, who, role, children }: { icon: ReactNode; who: string; role?: string; children: ReactNode }) => (
  <div style={{ display: 'flex', gap: 22, alignItems: 'flex-start' }}>
    <svg width={56} height={56} viewBox="-28 -28 56 56" style={{ flex: 'none', marginTop: 2 }}>
      {icon}
    </svg>
    <div>
      <div style={{ fontSize: 26, color: color('muted'), marginBottom: 4 }}>
        <b style={{ color: color('text'), fontWeight: 650 }}>{who}</b>
        {role && ` · ${role}`}
      </div>
      <div style={{ fontSize: 34, lineHeight: 1.3 }}>{children}</div>
    </div>
  </div>
);

/** A verdict or rejection reason to pick; `on` (0–1) fills it in. */
const Chip = ({ tone, on, children }: { tone: 'ok' | 'bad' | 'node-border'; on: number; children: ReactNode }) => {
  const c = color(tone);
  return (
    <span
      style={{
        fontSize: 28,
        fontWeight: 700,
        padding: '8px 22px',
        borderRadius: 12,
        border: `3px solid ${c}`,
        background: `color-mix(in srgb, ${c} ${on * 100}%, transparent)`,
        color: `color-mix(in srgb, #fff ${on * 100}%, ${c})`,
      }}
    >
      {children}
    </span>
  );
};

function TicketScene({ frame }: { frame: number }) {
  const { draft, verdict, comment } = TICKET_BEATS;
  const show = (at: number) => progress(frame, at, at + 12);
  // What came before steps back once the next part arrives.
  const dim = (at: number) => 1 - 0.55 * progress(frame, at, at + 12);
  const block = (at: number, dimAt?: number): CSSProperties => {
    const t = show(at);
    return { ...rise(t, 20), opacity: t * (dimAt === undefined ? 1 : dim(dimAt)), marginTop: 34 };
  };
  return (
    <div
      style={{
        position: 'absolute',
        top: 8,
        left: 56,
        right: 56,
        padding: '6px 44px 42px',
        border: `2px solid ${color('edge')}`,
        borderRadius: 28,
        background: color('surface'),
        boxShadow: '0 12px 32px rgb(15 23 42 / 0.08)',
      }}
    >
      <div style={block(4, verdict)}>
        <Section>Customer message</Section>
        <Message icon={<Envelope x={0} y={0} scale={1.6} />} who="Alex Carter" role="Customer">
          My account NSB01234 is locked and I can’t get in. Can you help?
        </Message>
      </div>
      <div style={block(draft + 4, verdict)}>
        <Section>Suggested reply</Section>
        <Message icon={<Reply x={0} y={0} scale={1.7} stroke={color('node-border')} />} who="Support agent">
          Dear Alex Carter, to help with your login, please reply with the email address on your account.
        </Message>
      </div>
      <div style={block(verdict + 4, comment)}>
        <Section>Verdict</Section>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <Chip tone="ok" on={0}>
            Approve
          </Chip>
          <Chip tone="bad" on={progress(frame, verdict + 18, verdict + 24)}>
            Reject
          </Chip>
          <span style={{ width: 22 }} />
          <Chip tone="node-border" on={0}>
            Wording
          </Chip>
          <Chip tone="bad" on={progress(frame, verdict + 42, verdict + 48)}>
            Wrong process
          </Chip>
        </div>
      </div>
      <div style={block(comment + 4)}>
        <Section>Comment</Section>
        <Message icon={<Comment x={0} y={-2} scale={1.05} />} who="Jordan M." role="Expert">
          We have the account number: <Mark t={progress(frame, comment + 30, comment + 48)}>never ask for what we can find</Mark>.{' '}
          <Mark t={progress(frame, comment + 58, comment + 76)}>Locked: unlock link, or security if flagged</Mark>.
        </Message>
      </div>
    </div>
  );
}

/* Scene 3: the loop, every day, as the post animates it. Its wide layout,
   the full width of the frame: the phone layout would fill only half. While
   the night grows the DAG, the camera moves in on it, so the new branches
   read on a phone, and back out for day 2. */

const WHOLE = { x: 0, width: 960 };
const DAG = { x: 150, y: 260, width: 570 };

function LoopScene({ frame }: { frame: number }) {
  const { height } = LAYOUTS.wide;
  const at = Math.min(SHADOW_LOOP_FRAMES - 1, Math.max(0, Math.round(frame * LOOP_SPEED)));
  const { spark, day2 } = SHADOW_LOOP_BEATS;
  const zoom = progress(at, spark, spark + 30) * (1 - progress(at, day2, day2 + 30));
  // The part of the layout in view: all of it, centred, or the DAG.
  const width = lerp(WHOLE.width, DAG.width, zoom);
  const scale = W / width;
  const view = STAGE.height / scale;
  const x = lerp(WHOLE.x, DAG.x, zoom);
  const y = lerp(height / 2, DAG.y, zoom) - view / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: WHOLE.width, height, transform: `scale(${scale}) translate(${-x}px, ${-y}px)`, transformOrigin: '0 0' }}>
      <Freeze frame={at}>
        <ShadowLoop layout="wide" />
      </Freeze>
    </div>
  );
}

/* Scene 4: the bottleneck moves, as on the slide, in one step. */

const Ticket = ({ x, tone, opacity = 1 }: { x: number; tone: 'fix' | 'draft'; opacity?: number }) => {
  const y = PIPE.y - TICKET.h / 2;
  const line = tone === 'fix' ? color('added') : color('node-border');
  return (
    <g opacity={opacity}>
      <rect x={x - TICKET.w / 2} y={y} width={TICKET.w} height={TICKET.h} rx={3} fill={color('surface')} stroke={color('node-border')} strokeWidth={2} />
      <line x1={x - 7} x2={x + 7} y1={y + 10} y2={y + 10} stroke={line} strokeWidth={2.5} strokeLinecap="round" />
      <line x1={x - 7} x2={x + 3} y1={y + 18} y2={y + 18} stroke={line} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
};

function BottleneckScene({ frame }: { frame: number }) {
  const M = BOTTLENECK.move;
  // The coding agent splits off from me and opens the code step wide; the
  // waiting fixes leave, the bottle slides to the experts, and drafts pile up there.
  const split = progress(frame, M, M + 27, Easing.bezier(0.4, 0, 0.2, 1));
  const widen = progress(frame, M + 3, M + 30, Easing.bezier(0.3, 0.7, 0.3, 1));
  const pill = progress(frame, M + 24, M + 54, Easing.bezier(0.5, 0, 0.3, 1));
  const meX = lerp(MINE, X.me, split);
  const coderX = lerp(MINE, X.coder, split);
  const fixes = [0, 1, 2, 3].map((i) => MINE - GATE_W / 2 - 26 - i * TICKET.gap);
  const drafts = [0, 1, 2, 3, 4].map((i) => X.expert - GATE_W / 2 - 26 - i * TICKET.gap);
  const Name = ({ x, children, opacity = 1 }: { x: number; children: ReactNode; opacity?: number }) => (
    <text x={x} y={194} textAnchor="middle" fontSize={30} fontWeight={600} fill={color('text')} opacity={opacity}>
      {children}
    </text>
  );
  const Step = ({ x, children, opacity = 1 }: { x: number; children: ReactNode; opacity?: number }) => (
    <text x={x} y={PIPE.y + 118} textAnchor="middle" fontSize={28} fontWeight={600} fill={color('muted')} opacity={opacity}>
      {children}
    </text>
  );
  return (
    <svg viewBox="0 -10 1136 460" width={W} height={(W * 460) / 1136} style={{ display: 'block', position: 'absolute', top: 236 }}>
      <defs>
        <ArrowMarker id="video-pipe-arrow" />
      </defs>
      <rect x={PIPE.from} y={PIPE.y - PIPE.h / 2} width={PIPE.to - PIPE.from} height={PIPE.h} fill={color('node-bg')} />
      <line x1={PIPE.from} x2={PIPE.to} y1={PIPE.y - PIPE.h / 2} y2={PIPE.y - PIPE.h / 2} stroke={color('edge')} strokeWidth={2} />
      <line x1={PIPE.from} x2={PIPE.to} y1={PIPE.y + PIPE.h / 2} y2={PIPE.y + PIPE.h / 2} stroke={color('edge')} strokeWidth={2} />
      <line x1={PIPE.to - 40} x2={PIPE.to + 26} y1={PIPE.y} y2={PIPE.y} stroke={color('node-border')} strokeWidth={3} markerEnd="url(#video-pipe-arrow)" />

      <Gate x={X.expert} h={52} />
      <Step x={X.expert}>Grade</Step>
      <Gate x={meX} h={96} />
      <Gate x={coderX} h={lerp(20, 140, widen)} />
      <Step x={MINE} opacity={1 - split}>
        Specify & code
      </Step>
      <Step x={meX} opacity={split}>
        Specify
      </Step>
      <Step x={coderX} opacity={split}>
        Code
      </Step>

      {fixes.map((x, i) => {
        const go = progress(frame, M + 4 + 4 * i, M + 31 + 4 * i, Easing.in(Easing.quad));
        return <Ticket key={x} x={lerp(x, EXIT, go)} tone="fix" opacity={1 - progress(frame, M + 18 + 4 * i, M + 31 + 4 * i)} />;
      })}
      {drafts.map((x, i) => {
        const at = M + 36 + 5 * i;
        return <Ticket key={x} x={lerp(PIPE.from + 16, x, progress(frame, at, at + 27, Easing.out(Easing.quad)))} tone="draft" opacity={progress(frame, at, at + 9)} />;
      })}

      <Experts x={X.expert} y={118} scale={1.6} />
      <Name x={X.expert}>Experts</Name>
      <g opacity={split}>
        <Agent x={coderX} y={118} scale={1.7} typing={1} />
        <Name x={coderX}>Coding agent</Name>
      </g>
      <g opacity={1 - split}>
        <Developer x={meX} y={118} scale={1.7} />
        <Name x={meX}>Me, coding</Name>
      </g>
      <g opacity={split}>
        <Me x={meX} y={118} scale={1.7} />
        <Name x={meX}>Me</Name>
      </g>

      <Bottle x={lerp(MINE, X.expert, pill) + 30} y={30} />
    </svg>
  );
}

/* Scene 5: what follows. The captions carry it; the stage holds the
   bottleneck, drawn large, and where to read more. */

function CloseScene({ frame }: { frame: number }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 72,
        paddingBottom: 80,
      }}
    >
      <svg width={624} height={144} viewBox="-130 -30 260 60" style={rise(progress(frame, 8, 20))}>
        <Bottle x={0} y={0} />
      </svg>
      <div style={{ fontSize: 40, fontWeight: 600, color: color('muted'), ...rise(progress(frame, CLOSE.advice, CLOSE.advice + 12)) }}>
        danielfridljand.de
      </div>
    </div>
  );
}

/* The video: the scenes in order, each with its captions. */

interface Scene {
  frames: number;
  draw: (frame: number) => ReactNode;
  /** Each caption from the frame it comes in at, counted from the scene's start. */
  captions: [number, string][];
}

const SCENES: Scene[] = [
  {
    frames: FACTORY.frames,
    draw: (frame) => <FactoryScene frame={frame} />,
    captions: [
      [0, 'A dark factory runs on its test suite.'],
      [FACTORY.define, 'A spec goes in, tested code comes out, and nobody reads the code.'],
      [FACTORY.staff, 'On a support automation I built, the test suite was the support staff.'],
    ],
  },
  {
    frames: TICKET_BEATS.frames,
    draw: (frame) => <TicketScene frame={frame} />,
    captions: [
      [0, 'One ticket, with invented details: a customer is locked out.'],
      [TICKET_BEATS.draft, 'The support agent drafts a reply. Nothing goes out unless an expert approves it.'],
      [TICKET_BEATS.verdict, 'The expert answering the ticket rejects it: wrong process.'],
      [TICKET_BEATS.comment, 'Their comment holds two rules nobody had written down.'],
    ],
  },
  {
    frames: LOOP.frames,
    draw: (frame) => <LoopScene frame={frame} />,
    captions: [
      [0, 'Every day, the experts grade each draft while answering their tickets.'],
      [loopBeat(SHADOW_LOOP_BEATS.take), 'I turn each rejection into a fix plan, two sentences long.'],
      [loopBeat(SHADOW_LOOP_BEATS.night), 'Overnight, a coding agent builds them all.'],
      [loopBeat(SHADOW_LOOP_BEATS.day2), 'By morning the tree has grown, and the same tickets come back approved.'],
    ],
  },
  {
    frames: BOTTLENECK.frames,
    draw: (frame) => <BottleneckScene frame={frame} />,
    captions: [
      [0, 'Without coding agents, the bottleneck would have been me, writing the code.'],
      [BOTTLENECK.move, 'With fixes ready by morning, it moved to the experts. Their time set the pace.'],
    ],
  },
  {
    frames: CLOSE.frames,
    draw: (frame) => <CloseScene frame={frame} />,
    captions: [
      [0, 'Every system has a bottleneck. Lift it, and the next one sets the pace.'],
      [CLOSE.advice, 'So get experts grading real drafts early, and make each grade quick to give.'],
    ],
  },
];

const TIMELINE = SCENES.map((scene, i) => ({ ...scene, start: SCENES.slice(0, i).reduce((sum, s) => sum + s.frames, 0) }));
const CAPTIONS = TIMELINE.flatMap(({ start, captions }) => captions.map(([at, text]) => ({ at: start + at, text })));
const FRAMES = TIMELINE.reduce((sum, s) => sum + s.frames, 0);

export const TEST_SUITE_VIDEO = {
  width: W,
  height: H,
  frames: FRAMES,
  /** The frame LinkedIn shows before the video plays: the factory built, under the first caption. */
  cover: FACTORY.define - 2,
};

function Captions({ frame }: { frame: number }) {
  const i = CAPTIONS.findLastIndex(({ at }) => at <= frame);
  const style: CSSProperties = {
    position: 'absolute',
    top: 124,
    left: 72,
    right: 72,
    margin: 0,
    fontSize: 52,
    lineHeight: 1.2,
    fontWeight: 650,
    letterSpacing: '-0.01em',
    textWrap: 'pretty',
  } as CSSProperties;
  const current = CAPTIONS[i];
  const previous = CAPTIONS[i - 1];
  const t = current.at === 0 ? 1 : progress(frame, current.at + 4, current.at + 14);
  const gone = progress(frame, current.at, current.at + 6);
  return (
    <>
      {previous && gone < 1 && <p style={{ ...style, opacity: 1 - gone }}>{previous.text}</p>}
      <p style={{ ...style, ...rise(t, 12) }}>{current.text}</p>
    </>
  );
}

/** `at` shows one frame, for the cover. */
export const TestSuiteVideo = ({ at }: { at?: number }) => {
  const current = useCurrentFrame();
  const frame = at ?? current;
  return (
    <AbsoluteFill style={{ background: color('surface'), color: color('text'), fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 56, left: 72, right: 72, display: 'flex', justifyContent: 'space-between', fontSize: 30, color: color('muted') }}>
        <b style={{ color: color('text'), fontWeight: 600 }}>The Missing Test Suite</b>
        <span>Daniel Fridljand</span>
      </div>
      <Captions frame={frame} />
      {TIMELINE.map(({ start, frames, draw }, i) => {
        const local = frame - start;
        const last = i === TIMELINE.length - 1;
        if (local < 0 || (!last && local >= frames + FADE / 2)) return null;
        // Out through white: this scene leaves, then the next one comes in.
        const opacity = (i === 0 ? 1 : progress(local, FADE / 2, FADE)) * (last ? 1 : 1 - progress(local, frames, frames + FADE / 2));
        return (
          <div key={start} style={{ position: 'absolute', top: STAGE.top, left: 0, width: W, height: STAGE.height, opacity }}>
            {draw(local)}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(frame / (FRAMES - 1)) * 100}%`, background: color('added') }} />
    </AbsoluteFill>
  );
};

/** The cover LinkedIn shows before the video plays. */
export const TestSuiteVideoCover = () => <TestSuiteVideo at={TEST_SUITE_VIDEO.cover} />;
