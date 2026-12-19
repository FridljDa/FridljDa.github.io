/**
 * Workflow or Agent as a short video for LinkedIn, in the frame of the other
 * videos (video.tsx): the case for starting with an agent, which The Missing
 * Test Suite's talk ends on and its video leaves out.
 *
 * 1. The position, and what the two words mean: who decides the next step.
 * 2. The workflow I built, where it is the right tool: a locked account, the
 *    security flag checked first, every time.
 * 3. Where it ran out: a branch for every request against every account
 *    state, and branches that answer fewer tickets each (the post's grid and
 *    coverage figures).
 * 4. The posts arguing for one agent, before the project and since, and the
 *    project moving to today as an agent.
 * 5. What I'd do: the agent by default, and code only for a type that is
 *    common and keeps failing, or can't be undone (the post's last figure).
 * 6. Where the experts' feedback goes then: a line in the prompt.
 *
 * Told as what I think now, with the first design as the experience behind
 * it. The example is the posts' invented one.
 */
import type { ReactNode } from 'react';
import { interpolateColors, useCurrentFrame } from 'remotion';
import { Tag, ArrowMarker } from '../components/map-parts';
import { BRANCHES, DECIDED, INTENTS, LegendEntry, Lock, TYPES, answered, routeColor } from '../components/DecisionFigures';
import { Agent, Comment, Envelope, Experts, Grade, Person, Reply, color, lerp, progress } from './shared';
import { H, SITE, STAGE, Video, W, pop, rise, sequence, type Scene } from './video';

// Beats, in frames from the start of their scene.
const DEFINE = { frames: 240, words: 110 };
const WORKFLOW = { frames: 300, flag: 100, prompt: 210 };
const GRID = { frames: 320, gaps: 100, coverage: 220 };
const POSTS_BEATS = { frames: 300, today: 200 };
const DEFAULT_BEATS = { frames: 360, common: 120, undo: 240 };
const CLOSE = { frames: 270, shadow: 140 };

const show = (frame: number, at: number, length = 10) => progress(frame, at, at + length);

const Text = ({ x = W / 2, y, size = 34, weight = 600, muted = false, anchor = 'middle', opacity = 1, children }: { x?: number; y: number; size?: number; weight?: number; muted?: boolean; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: ReactNode }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={weight} fill={color(muted ? 'muted' : 'text')} opacity={opacity}>
    {children}
  </text>
);

const Stage = ({ children }: { children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${STAGE.height}`} width={W} height={STAGE.height} style={{ display: 'block', overflow: 'visible' }}>
    <defs>
      <ArrowMarker id="wa-arrow" />
    </defs>
    {children}
  </svg>
);

/** A workflow's tree, growing from its root: `t` from 0 to 1. */
function Tree({ x, y, scale, t = 1, opacity = 1 }: { x: number; y: number; scale: number; t?: number; opacity?: number }) {
  const root = { x: -36, y: 0 };
  const mids = [{ x: 0, y: -18 }, { x: 0, y: 18 }];
  const leaves = [-27, -9, 9, 27].map((ly) => ({ x: 36, y: ly }));
  const edge = { stroke: color('node-border'), strokeWidth: 2.2 / scale * 3 };
  const level = (k: number) => progress(t, k / 3, (k + 1) / 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {mids.map((m, i) => (
        <line key={i} x1={root.x} y1={root.y} x2={lerp(root.x, m.x, level(1))} y2={lerp(root.y, m.y, level(1))} {...edge} />
      ))}
      {leaves.map((l, i) => {
        const m = mids[i < 2 ? 0 : 1];
        return <line key={i} x1={m.x} y1={m.y} x2={lerp(m.x, l.x, level(2))} y2={lerp(m.y, l.y, level(2))} {...edge} />;
      })}
      <circle cx={root.x} cy={root.y} r={6 * level(0)} fill={color('node-border')} />
      {mids.map((m, i) => (
        <circle key={i} cx={m.x} cy={m.y} r={5 * level(1)} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} opacity={level(1)} />
      ))}
      {leaves.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={5 * level(2)} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} opacity={level(2)} />
      ))}
    </g>
  );
}

/** A box with a label, centred on (x, y). */
function Box({ x, y, w, h = 96, children, stroke = color('node-border'), strokeWidth = 3, opacity = 1, size = 34 }: { x: number; y: number; w: number; h?: number; children: ReactNode; stroke?: string; strokeWidth?: number; opacity?: number; size?: number }) {
  return (
    <g opacity={opacity}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill={color('node-bg')} stroke={stroke} strokeWidth={strokeWidth} />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={size} fontWeight={600} fill={color('text')}>
        {children}
      </text>
    </g>
  );
}

/* Scene 1: the position, and the two words. */

function DefineScene({ frame }: { frame: number }) {
  const card = { x: 90, w: 900, h: 340, rx: 32 };
  const tag = pop(frame, 56);
  return (
    <Stage>
      <g style={rise(show(frame, 4))}>
        <rect x={card.x} y={40} width={card.w} height={card.h} rx={card.rx} fill={color('node-bg')} stroke={color('edge')} strokeWidth={3} />
        <Tree x={250} y={210} scale={3} t={progress(frame, 8, 40)} />
        <rect x={420} y={150} width={30} height={30} rx={6} fill={routeColor(true)} />
        <Text x={468} y={177} size={52} weight={700} anchor="start">
          Workflow
        </Text>
        <Text x={420} y={250} size={36} weight={500} muted anchor="start">
          Code decides the next step
        </Text>
      </g>
      <g style={rise(show(frame, 22))}>
        <rect x={card.x} y={440} width={card.w} height={card.h} rx={card.rx} fill={color('added-bg')} stroke={color('added')} strokeWidth={3} />
        <Agent x={250} y={610} scale={3.4} typing={progress(frame, 30, 90)} />
        <rect x={420} y={550} width={30} height={30} rx={6} fill={routeColor(false)} />
        <Text x={468} y={577} size={52} weight={700} anchor="start">
          Agent
        </Text>
        <g transform={`translate(730 560) scale(${tag}) translate(-730 -560)`}>
          <Tag x={730} y={560} text="Default" size={28} />
        </g>
        <Text x={420} y={650} size={36} weight={500} muted anchor="start">
          The LLM decides the next step
        </Text>
      </g>
    </Stage>
  );
}

/* Scene 2: the workflow I built, for a locked account. */

function WorkflowScene({ frame }: { frame: number }) {
  const lit = show(frame, WORKFLOW.flag + 6, 14);
  const line = (y1: number, y2: number, at: number, x1 = 540, x2 = 540) => {
    const t = progress(frame, at, at + 10);
    return <line x1={x1} y1={y1} x2={lerp(x1, x2, t)} y2={lerp(y1, y2, t)} stroke={color('node-border')} strokeWidth={4} markerEnd={t > 0.95 ? 'url(#wa-arrow)' : undefined} opacity={t > 0 ? 1 : 0} />;
  };
  const diamond = { x: 540, y: 420, w: 190, h: 82 };
  return (
    <Stage>
      <g style={rise(show(frame, 4))}>
        <Envelope x={540} y={50} scale={2.8} />
        <Text y={130} size={34}>
          Account locked
        </Text>
      </g>
      {line(152, 206, 16)}
      <Box x={540} y={262} w={500} opacity={show(frame, 24)}>
        Look up the account
      </Box>
      {line(312, 330, 34)}
      <g opacity={show(frame, 40)}>
        <path
          d={`M${diamond.x},${diamond.y - diamond.h} L${diamond.x + diamond.w},${diamond.y} L${diamond.x},${diamond.y + diamond.h} L${diamond.x - diamond.w},${diamond.y} Z`}
          fill={interpolateColors(lit, [0, 1], ['#f8fafc', '#dbeafe'])}
          stroke={interpolateColors(lit, [0, 1], ['#64748b', '#2563eb'])}
          strokeWidth={3 + 3 * lit}
        />
        <Text y={432} size={36}>
          Flagged?
        </Text>
      </g>
      {line(450, 610, 54, diamond.x - diamond.w + 40, 280)}
      {line(450, 610, 62, diamond.x + diamond.w - 40, 800)}
      <Text x={300} y={520} size={30} muted anchor="end" opacity={show(frame, 58)}>
        No
      </Text>
      <Text x={780} y={520} size={30} muted anchor="start" opacity={show(frame, 66)}>
        Yes
      </Text>
      <g opacity={show(frame, 66)}>
        <rect x={110} y={620} width={340} height={150} rx={18} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={3} />
        <Reply x={280} y={668} scale={1.9} stroke={color('node-border')} />
        <Text x={280} y={742} size={32}>
          Unlock steps
        </Text>
      </g>
      <g opacity={show(frame, 74)}>
        <rect x={630} y={620} width={340} height={150} rx={18} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={3} />
        <Person x={800} y={668} scale={1.6} fill={color('text')} />
        <Text x={800} y={742} size={32}>
          Escalate
        </Text>
      </g>
      <g style={rise(lit)}>
        <Grade x={360} y={858} ok r={26} />
        <Text x={402} y={870} size={34} anchor="start">
          Checked first, every time
        </Text>
      </g>
    </Stage>
  );
}

/* Scene 3: a branch for every cell, and what the branches answered. */

const GRID_LAYOUT = { cols: [440, 660, 880], rows: [190, 360, 530], cell: { w: 200, h: 136 }, head: 84, size: 32 };
const SHORT_STATES = ['Verified', 'Flagged', 'Closed'];

function GridScene({ frame }: { frame: number }) {
  const { cols, rows, cell, head, size } = GRID_LAYOUT;
  const gone = show(frame, GRID.coverage, 16);
  // The gaps, one after the other, row by row.
  let gap = 0;
  const cells = INTENTS.flatMap((_, i) =>
    cols.map((cx, j) => {
      const cy = rows[i];
      const decided = DECIDED[`${i},${j}`];
      const box = { x: cx - cell.w / 2, y: cy - cell.h / 2, width: cell.w, height: cell.h, rx: 14 };
      if (decided) {
        const at = decided.escalate ? 26 : 12;
        return (
          <g key={`${i}${j}`} style={rise(show(frame, at))}>
            <rect {...box} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={3} />
            {decided.escalate ? <Person x={cx} y={cy - 18} scale={1.2} fill={color('text')} /> : <Reply x={cx} y={cy - 18} scale={1.6} stroke={color('node-border')} />}
            <Text x={cx} y={cy + 44} size={size - 4}>
              {decided.text}
            </Text>
          </g>
        );
      }
      const at = GRID.gaps + 10 + 11 * gap++;
      const s = pop(frame, at);
      return (
        <g key={`${i}${j}`} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <rect {...box} fill={color('other-bg')} stroke={color('other')} strokeWidth={3} strokeDasharray="9 7" />
          <text x={cx} y={cy} dy="0.35em" textAnchor="middle" fontSize={56} fontWeight={700} fill={color('other')}>
            ?
          </text>
        </g>
      );
    }),
  );
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - gone }}>
        <Stage>
          {SHORT_STATES.map((state, j) => (
            <Text key={state} x={cols[j]} y={head} size={size} muted opacity={show(frame, 4)}>
              {state}
            </Text>
          ))}
          {INTENTS.map((intent, i) => (
            <foreignObject key={intent} x={60} y={rows[i] - 50} width={260} height={100} opacity={show(frame, i === 0 ? 4 : GRID.gaps + 4 + 33 * (i - 1))}>
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.15 }}>{intent}</div>
            </foreignObject>
          ))}
          {cells}
          <Text y={700} size={30} muted opacity={show(frame, GRID.gaps + 90)}>
            Seven cells nobody decided, in a toy of three by three
          </Text>
        </Stage>
      </div>
      {frame >= GRID.coverage && (
        <div style={{ position: 'absolute', inset: 0, opacity: show(frame, GRID.coverage + 10, 14) }}>
          <Coverage frame={frame - GRID.coverage - 14} />
        </div>
      )}
    </>
  );
}

function Coverage({ frame }: { frame: number }) {
  const plot = { left: 150, right: 900, top: 120, bottom: 700 };
  const x = (k: number) => plot.left + (k / BRANCHES) * (plot.right - plot.left);
  const y = (share: number) => plot.bottom - share * (plot.bottom - plot.top);
  const drawn = progress(frame, 6, 66) * BRANCHES;
  const points = Array.from({ length: BRANCHES + 1 }, (_, k) => ({ x: x(k), y: y(answered(k)) })).filter((_, k) => k <= drawn);
  const axis = { stroke: color('edge'), strokeWidth: 3 };
  const top = y(answered(BRANCHES));
  return (
    <Stage>
      <rect x={plot.left} y={y(1)} width={plot.right - plot.left} height={top - y(1)} fill={color('other-bg')} />
      <line x1={plot.left} x2={plot.right} y1={y(1)} y2={y(1)} stroke={color('other')} strokeWidth={3} strokeDasharray="9 7" />
      <Text x={plot.right + 14} y={y(1) + 11} size={30} muted anchor="start">
        All
      </Text>
      <Text x={plot.right - 20} y={(y(1) + top) / 2 + 11} size={32} anchor="end">
        <tspan fill={color('other')}>Unanswered</tspan>
      </Text>
      <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} {...axis} />
      <line x1={plot.left} x2={plot.left} y1={plot.bottom} y2={plot.top - 20} {...axis} />
      <text transform={`translate(${plot.left - 30} ${(plot.top + plot.bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize={32} fontWeight={600} fill={color('muted')}>
        Tickets answered
      </text>
      <Text x={plot.right} y={plot.bottom + 52} size={32} muted anchor="end">
        Branches written →
      </Text>
      <polyline points={points.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={color('node-border')} strokeWidth={5} strokeLinejoin="round" />
      {points.slice(1).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={9} fill={color('node-border')} stroke={color('surface')} strokeWidth={3} />
      ))}
      <Text y={870} size={28} weight={500} muted>
        Schematic, not measured
      </Text>
    </Stage>
  );
}

/* Scene 4: the posts arguing for one agent, and the project moved to today. */

const AXIS = { left: 70, right: 930, y: 720, start: 2025 * 12 + 5, months: 19 };
const monthX = (year: number, month: number) => AXIS.left + ((year * 12 + month - 1 - AXIS.start) / AXIS.months) * (AXIS.right - AXIS.left);
const POSTS = [
  { when: [2025, 6.5], date: 'June 2025', who: 'Cognition', title: 'Don’t build multi-agents' },
  { when: [2026, 10.5], date: 'October 2026', who: 'Anthropic', title: 'Fold subagents into the main loop' },
  { when: [2026, 12.5], date: 'December 2026', who: 'Microsoft Research', title: 'Freehand: no preset workflows' },
] as const;

function PostsScene({ frame }: { frame: number }) {
  const today = progress(frame, POSTS_BEATS.today + 4, POSTS_BEATS.today + 34);
  const project = { from: monthX(2026, 1), to: monthX(2026, 4) };
  const shift = (AXIS.right - project.to) * today;
  const box = { x: project.from + shift, w: project.to - project.from, h: 80 };
  const centre = box.x + box.w / 2;
  return (
    <Stage>
      {POSTS.map((post, i) => {
        const at = 14 + 52 * i;
        const y = 30 + 165 * i;
        return (
          <g key={post.who} style={rise(show(frame, at))} opacity={1 - 0.45 * today}>
            <rect x={90} y={y} width={900} height={140} rx={20} fill={color('node-bg')} stroke={color('edge')} strokeWidth={3} />
            <Text x={130} y={y + 56} size={30} weight={500} muted anchor="start">
              {post.who} · {post.date}
            </Text>
            <Text x={130} y={y + 104} size={38} weight={650} anchor="start">
              {post.title}
            </Text>
          </g>
        );
      })}
      <line x1={AXIS.left} x2={AXIS.right + 20} y1={AXIS.y} y2={AXIS.y} stroke={color('node-border')} strokeWidth={4} />
      <line x1={monthX(2026, 1)} x2={monthX(2026, 1)} y1={AXIS.y - 16} y2={AXIS.y + 16} stroke={color('node-border')} strokeWidth={4} />
      <Text x={AXIS.left} y={AXIS.y + 56} size={28} muted anchor="start">
        2025
      </Text>
      <Text x={monthX(2026, 1) + 12} y={AXIS.y + 56} size={28} muted anchor="start">
        2026
      </Text>
      <Text x={AXIS.right + 20} y={AXIS.y + 56} size={28} muted anchor="end">
        Now
      </Text>
      {POSTS.map((post, i) => (
        <circle key={post.who} cx={monthX(post.when[0], post.when[1])} cy={AXIS.y} r={14 * pop(frame, 18 + 52 * i)} fill={color('text')} stroke={color('surface')} strokeWidth={4} />
      ))}
      {/* The project: the workflow in early 2026, moving to today as an agent. */}
      <g opacity={show(frame, 4)}>
        <rect x={box.x} y={AXIS.y - box.h / 2 - 100} width={box.w} height={box.h} rx={14} fill={interpolateColors(today, [0, 1], ['#f8fafc', '#dbeafe'])} stroke={interpolateColors(today, [0, 1], ['#64748b', '#2563eb'])} strokeWidth={3} />
        <Tree x={centre} y={AXIS.y - 100} scale={0.95} opacity={1 - today} />
        <Agent x={centre} y={AXIS.y - 100} scale={1.1} opacity={today} />
        <line x1={centre} x2={centre} y1={AXIS.y - 60} y2={AXIS.y - 14} stroke={color('edge')} strokeWidth={3} />
        <Text x={centre} y={AXIS.y + 110} size={32} opacity={1 - today}>
          My project
        </Text>
        <Text x={centre} y={AXIS.y + 110} size={32} opacity={today}>
          Today: an agent
        </Text>
      </g>
    </Stage>
  );
}

/* Scene 5: the agent by default, code where it has earned its place. */

function DefaultScene({ frame }: { frame: number }) {
  const plot = { left: 130, right: 1000, top: 440, bottom: 820 };
  const bar = 54;
  const slot = (plot.right - plot.left) / TYPES.length;
  const cx = (i: number) => plot.left + slot * (i + 0.5);
  const top = (share: number) => plot.bottom - share * (plot.bottom - plot.top);
  const common = show(frame, DEFAULT_BEATS.common + 8, 16);
  const undo = show(frame, DEFAULT_BEATS.undo + 8, 16);
  const locked = TYPES.findIndex((t) => t.irreversible);
  const bracket = { x1: cx(0) - bar / 2, x2: cx(1) + bar / 2, y: plot.top - 22 };
  return (
    <Stage>
      <g style={rise(show(frame, 2))}>
        <LegendEntry at={{ x: 100, y: 60 }} code name="Workflow" what="Code decides the next step" size={34} />
      </g>
      <g style={rise(show(frame, 10))}>
        <LegendEntry at={{ x: 100, y: 190 }} name="Agent" what="The LLM decides the next step" size={34} tag="Default" />
      </g>
      <line x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} stroke={color('edge')} strokeWidth={3} />
      <text transform={`translate(${plot.left - 30} ${(plot.top + plot.bottom) / 2}) rotate(-90)`} textAnchor="middle" fontSize={32} fontWeight={600} fill={color('muted')}>
        Tickets
      </text>
      <Text x={plot.right} y={plot.bottom + 56} size={32} muted anchor="end">
        Request types, most common first →
      </Text>
      {TYPES.map((t, i) => {
        const grow = progress(frame, 20 + 5 * i, 44 + 5 * i);
        const h = (plot.bottom - top(t.share)) * grow;
        const toCode = !t.code ? 0 : t.irreversible ? undo : common;
        return <rect key={i} x={cx(i) - bar / 2} y={plot.bottom - h} width={bar} height={h} rx={4} fill={interpolateColors(toCode, [0, 1], ['#2563eb', '#64748b'])} />;
      })}
      <g opacity={common}>
        <path d={`M${bracket.x1},${bracket.y + 10} V${bracket.y} H${bracket.x2} V${bracket.y + 10}`} fill="none" stroke={color('text')} strokeWidth={3} />
        <Grade x={bracket.x1 + 18} y={bracket.y - 32} ok={false} r={18} />
        <Text x={bracket.x1 + 48} y={bracket.y - 20} size={32} anchor="start">
          Common, agent fails
        </Text>
      </g>
      <g opacity={undo} transform={`translate(${cx(locked)} ${top(TYPES[locked].share) - 34})`}>
        <g transform="scale(1.6)">
          <Lock x={-7} y={-6} />
        </g>
        <Text x={14} y={0} size={32} anchor="start">
          Can’t undo
        </Text>
      </g>
    </Stage>
  );
}

/* Scene 6: where the experts' feedback goes, and what an agent is quickest to. */

const RULES = ['Never ask for what we can find.', 'Locked: unlock link, or security if flagged.'];

function CloseScene({ frame }: { frame: number }) {
  const card = { x: 110, y: 40, w: 860, h: 480 };
  return (
    <Stage>
      <g style={rise(show(frame, 4))}>
        <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={28} fill={color('node-bg')} stroke={color('edge')} strokeWidth={3} />
        <Agent x={card.x + 76} y={card.y + 74} scale={1.6} />
        <Text x={card.x + 140} y={card.y + 86} size={34} anchor="start">
          The agent’s prompt
        </Text>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={card.x + 50} y={card.y + 150 + 44 * k} width={[620, 700, 520][k]} height={18} rx={9} fill={color('edge')} />
        ))}
      </g>
      {RULES.map((rule, k) => {
        const t = show(frame, 34 + 26 * k, 14);
        const y = card.y + 300 + 84 * k;
        return (
          <g key={rule} style={rise(t)}>
            <rect x={card.x + 36} y={y - 44} width={card.w - 72} height={70} rx={12} fill="#fde8c8" />
            <Comment x={card.x + 76} y={y - 9} scale={1.3} />
            <Text x={card.x + 120} y={y + 2} size={32} anchor="start">
              {rule}
            </Text>
          </g>
        );
      })}
      <g style={rise(show(frame, CLOSE.shadow + 8))}>
        <Experts x={540} y={660} scale={2.6} />
        <Grade x={610} y={620} ok r={30 * pop(frame, CLOSE.shadow + 20)} />
      </g>
      <Text y={830} size={40} weight={600} muted opacity={show(frame, CLOSE.shadow + 36)}>
        {SITE}
      </Text>
    </Stage>
  );
}

/* The video: the scenes in order, each with its captions. */

const SCENES: Scene[] = [
  {
    frames: DEFINE.frames,
    draw: (frame) => <DefineScene frame={frame} />,
    captions: [
      [0, 'Start an LLM automation with an agent, and make code earn its place.'],
      [DEFINE.words, 'In a workflow, code decides the next step. In an agent, the model does.'],
    ],
  },
  {
    frames: WORKFLOW.frames,
    draw: (frame) => <WorkflowScene frame={frame} />,
    captions: [
      [0, 'Early 2026, I built a support automation as a workflow.'],
      [WORKFLOW.flag, 'For a locked account, code checks the security flag before any unlock, every time.'],
      [WORKFLOW.prompt, 'A prompt can ask for that order. Only code guarantees it.'],
    ],
  },
  {
    frames: GRID.frames,
    draw: (frame) => <GridScene frame={frame} />,
    captions: [
      [0, 'But a workflow only answers what someone wrote a branch for.'],
      [GRID.gaps, 'A branch for every kind of request, in every state its account can be in.'],
      [GRID.coverage, 'Each new branch answered fewer new tickets than the last.'],
    ],
  },
  {
    frames: POSTS_BEATS.frames,
    draw: (frame) => <PostsScene frame={frame} />,
    captions: [
      [0, 'Others have argued for one agent with tools, before my project and since.'],
      [POSTS_BEATS.today, 'Today I’d build it as an agent.'],
    ],
  },
  {
    frames: DEFAULT_BEATS.frames,
    draw: (frame) => <DefaultScene frame={frame} />,
    captions: [
      [0, 'The agent drafts a reply for every kind of request first.'],
      [DEFAULT_BEATS.common, 'Code takes a type over once it’s common and the experts keep rejecting the agent’s drafts,'],
      [DEFAULT_BEATS.undo, 'or once its action can’t be undone.'],
    ],
  },
  {
    frames: CLOSE.frames,
    draw: (frame) => <CloseScene frame={frame} />,
    captions: [
      [0, 'A rejection then becomes a line in the agent’s prompt, not a new branch.'],
      [CLOSE.shadow, 'And an agent is the quickest way to get experts grading real drafts.'],
    ],
  },
];

const VIDEO = sequence(SCENES);

export const WORKFLOW_AGENT_VIDEO = {
  width: W,
  height: H,
  frames: VIDEO.frames,
  /** The frame LinkedIn shows before the video plays: both words, the agent marked as the default. */
  cover: DEFINE.words - 4,
};

/** `at` shows one frame, for the cover. */
export const WorkflowAgentVideo = ({ at }: { at?: number }) => {
  const current = useCurrentFrame();
  return <Video title="Workflow or Agent" video={VIDEO} frame={at ?? current} />;
};

/** The cover LinkedIn shows before the video plays. */
export const WorkflowAgentVideoCover = () => <WorkflowAgentVideo at={WORKFLOW_AGENT_VIDEO.cover} />;
