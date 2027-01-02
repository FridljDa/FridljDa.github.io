/**
 * Workflow or Agent as a short video for LinkedIn, in the frame of the other
 * videos (video.tsx): the case for one agent, which The Missing Test Suite's
 * talk ends on and its video leaves out.
 *
 * 1. The position: one agent, with the guardrails in its tools; and what the
 *    two words mean, who decides the next step.
 * 2. The workflow I built, where it looked like the right tool: a locked
 *    account, the security flag checked first, every time.
 * 3. Where it ran out: its two outcomes become the first row of a grid of
 *    every request against every account state (the post's grid), and the
 *    branches answer fewer new tickets each (its coverage figure).
 * 4. The posts arguing for one agent, before the project and since, and the
 *    project moving to today as an agent.
 * 5. That agent, drawn large, with its tools: what must always happen inside
 *    them (the unlock tool checks the flag, refuses and says why), and no
 *    tool I wouldn't give it.
 * 6. How to handle a request goes in a skill, and the experts' feedback
 *    becomes a line in it.
 *
 * Scenes hand an element on where they can (Scene.carry), rather than
 * fading through white. Told as what I think now, with the first design as
 * the experience behind it. The example is the posts' invented one.
 */
import type { ReactNode } from 'react';
import { Easing, interpolateColors, useCurrentFrame } from 'remotion';
import { ArrowMarker } from '../components/map-parts';
import { BRANCHES, DECIDED, INTENTS, Lock, answered, routeColor } from '../components/DecisionFigures';
import { Agent, Comment, Envelope, Experts, Grade, Person, Reply, color, lerp, progress } from './shared';
import { H, HANDOVER, SITE, STAGE, Video, W, pop, rise, sequence, type Scene } from './video';

// Beats, in frames from the start of their scene.
const DEFINE = { frames: 220, words: 100 };
const WORKFLOW = { frames: 270, flag: 100 };
const GRID = { frames: 300, gaps: 95, coverage: 205 };
const POSTS_BEATS = { frames: 280, today: 175 };
const TOOLS = { frames: 390, refuse: 140, trust: 280 };
const CLOSE = { frames: 330, rules: 105, shadow: 215 };

const show = (frame: number, at: number, length = 10) => progress(frame, at, at + length);
const move = (frame: number, length = 26) => progress(frame, 0, length, Easing.bezier(0.4, 0, 0.2, 1));
/** 1 until the scene's last frames, then 0: all but what it hands on leaves. */
const staying = (frame: number, frames: number) => 1 - progress(frame, frames - 1 - HANDOVER, frames - 1);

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
  const edge = { stroke: color('node-border'), strokeWidth: 6.6 / scale };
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
      {[...mids, ...leaves].map((n, i) => {
        const k = i < 2 ? 1 : 2;
        return <circle key={i} cx={n.x} cy={n.y} r={5 * level(k)} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} opacity={level(k)} />;
      })}
    </g>
  );
}

/** A box with a label, centred on (x, y). */
function Box({ x, y, w, h = 96, children, opacity = 1 }: { x: number; y: number; w: number; h?: number; children: ReactNode; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={16} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={3} />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={34} fontWeight={600} fill={color('text')}>
        {children}
      </text>
    </g>
  );
}

/* Scene 1: the position, and the two words. */

function DefineScene({ frame }: { frame: number }) {
  const card = { x: 90, w: 900, h: 340, rx: 32 };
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
        <Text x={420} y={650} size={36} weight={500} muted anchor="start">
          The LLM decides the next step
        </Text>
      </g>
    </Stage>
  );
}

/* Scenes 2 and 3 share the locked account's two outcomes: the workflow's
   leaves become the first row of the grid. */

const OUTCOMES = [
  { kind: 'unlock', label: 'Unlock steps', flow: { x: 280, y: 695 }, cell: { x: 440, y: 190 } },
  { kind: 'escalate', label: 'Escalate', flow: { x: 800, y: 695 }, cell: { x: 660, y: 190 } },
] as const;
const FLOW_BOX = { w: 340, h: 150 };
const GRID_LAYOUT = { cols: [440, 660, 880], rows: [190, 360, 530], cell: { w: 200, h: 136 }, head: 84, size: 32 };

/** One outcome, as the workflow's leaf (t = 0) or the grid's cell (t = 1). */
function Outcome({ outcome, t, opacity = 1 }: { outcome: (typeof OUTCOMES)[number]; t: number; opacity?: number }) {
  const { cell } = GRID_LAYOUT;
  const x = lerp(outcome.flow.x, outcome.cell.x, t);
  const y = lerp(outcome.flow.y, outcome.cell.y, t);
  const w = lerp(FLOW_BOX.w, cell.w, t);
  const h = lerp(FLOW_BOX.h, cell.h, t);
  const icon = y + lerp(-27, -18, t);
  return (
    <g opacity={opacity}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={lerp(18, 14, t)} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={3} />
      {outcome.kind === 'escalate' ? <Person x={x} y={icon} scale={lerp(1.6, 1.2, t)} fill={color('text')} /> : <Reply x={x} y={icon} scale={lerp(1.9, 1.6, t)} stroke={color('node-border')} />}
      <Text x={x} y={y + lerp(47, 44, t)} size={lerp(32, 28, t)}>
        {outcome.label}
      </Text>
    </g>
  );
}

/* Scene 2: the workflow I built, for a locked account. */

function WorkflowScene({ frame }: { frame: number }) {
  const lit = show(frame, WORKFLOW.flag + 6, 14);
  const stay = staying(frame, WORKFLOW.frames);
  const line = (y1: number, y2: number, at: number, x1 = 540, x2 = 540) => {
    const t = progress(frame, at, at + 10);
    return <line x1={x1} y1={y1} x2={lerp(x1, x2, t)} y2={lerp(y1, y2, t)} stroke={color('node-border')} strokeWidth={4} markerEnd={t > 0.95 ? 'url(#wa-arrow)' : undefined} opacity={t > 0 ? 1 : 0} />;
  };
  const diamond = { x: 540, y: 420, w: 190, h: 82 };
  return (
    <Stage>
      <g opacity={stay}>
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
        <g style={rise(lit)}>
          <Grade x={360} y={858} ok r={26} />
          <Text x={402} y={870} size={34} anchor="start">
            Checked first, every time
          </Text>
        </g>
      </g>
      <Outcome outcome={OUTCOMES[0]} t={0} opacity={show(frame, 66)} />
      <Outcome outcome={OUTCOMES[1]} t={0} opacity={show(frame, 74)} />
    </Stage>
  );
}

/* Scene 3: a branch for every cell, and what the branches answered. */

const SHORT_STATES = ['Verified', 'Flagged', 'Closed'];

function GridScene({ frame }: { frame: number }) {
  const { cols, rows, cell, head, size } = GRID_LAYOUT;
  const gone = show(frame, GRID.coverage, 16);
  const arrive = move(frame);
  // The gaps, one after the other, row by row.
  let gap = 0;
  const gaps = INTENTS.flatMap((_, i) =>
    cols.map((cx, j) => {
      if (DECIDED[`${i},${j}`]) return null;
      const cy = rows[i];
      const at = GRID.gaps + 10 + 11 * gap++;
      const s = pop(frame, at);
      return (
        <g key={`${i}${j}`} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <rect x={cx - cell.w / 2} y={cy - cell.h / 2} width={cell.w} height={cell.h} rx={14} fill={color('other-bg')} stroke={color('other')} strokeWidth={3} strokeDasharray="9 7" />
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
            <Text key={state} x={cols[j]} y={head} size={size} muted opacity={show(frame, 16)}>
              {state}
            </Text>
          ))}
          {INTENTS.map((intent, i) => (
            <foreignObject key={intent} x={60} y={rows[i] - 50} width={260} height={100} opacity={show(frame, i === 0 ? 16 : GRID.gaps + 4 + 33 * (i - 1))}>
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.15 }}>{intent}</div>
            </foreignObject>
          ))}
          {OUTCOMES.map((outcome) => (
            <Outcome key={outcome.kind} outcome={outcome} t={arrive} />
          ))}
          {gaps}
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
const PROJECT = { from: monthX(2026, 1), to: monthX(2026, 4), y: AXIS.y - 100, h: 80 };
/** The project's agent at the end of scene 4, where scene 5 picks it up. */
const SMALL_AGENT = { x: AXIS.right - (PROJECT.to - PROJECT.from) / 2, y: PROJECT.y, scale: 1.1 };

function PostsScene({ frame }: { frame: number }) {
  const today = progress(frame, POSTS_BEATS.today + 4, POSTS_BEATS.today + 34);
  const stay = staying(frame, POSTS_BEATS.frames);
  const w = PROJECT.to - PROJECT.from;
  const x = PROJECT.from + (AXIS.right - PROJECT.to) * today;
  const centre = x + w / 2;
  return (
    <Stage>
      <g opacity={stay}>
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
        <g opacity={show(frame, 4)}>
          <rect x={x} y={PROJECT.y - PROJECT.h / 2} width={w} height={PROJECT.h} rx={14} fill={interpolateColors(today, [0, 1], ['#f8fafc', '#dbeafe'])} stroke={interpolateColors(today, [0, 1], ['#64748b', '#2563eb'])} strokeWidth={3} />
          <Tree x={centre} y={PROJECT.y} scale={0.95} opacity={1 - today} />
          <line x1={centre} x2={centre} y1={PROJECT.y + PROJECT.h / 2} y2={AXIS.y - 14} stroke={color('edge')} strokeWidth={3} />
          <Text x={centre} y={AXIS.y + 110} size={32} opacity={1 - today}>
            My project
          </Text>
          <Text x={centre} y={AXIS.y + 110} size={32} opacity={today}>
            Today: one agent
          </Text>
        </g>
      </g>
      {/* The agent stays: scene 5 draws it large. */}
      <Agent x={centre} y={PROJECT.y} scale={SMALL_AGENT.scale} opacity={today} />
    </Stage>
  );
}

/* Scene 5: one agent, the guardrails in its tools. */

const BIG_AGENT = { x: 540, y: 130, scale: 3 };
const TOOL = { w: 420, h: 150 };
const TOOL_AT = { lookup: { x: 290, y: 400 }, unlock: { x: 790, y: 400 }, escalate: { x: 290, y: 640 }, close: { x: 790, y: 640 } };

function Tool({ at, name, children, stroke = color('node-border'), dashed = false, opacity = 1 }: { at: { x: number; y: number }; name: string; children?: ReactNode; stroke?: string; dashed?: boolean; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <rect x={at.x - TOOL.w / 2} y={at.y - TOOL.h / 2} width={TOOL.w} height={TOOL.h} rx={18} fill={color(dashed ? 'surface' : 'node-bg')} stroke={stroke} strokeWidth={3} strokeDasharray={dashed ? '10 8' : undefined} />
      <Text x={at.x} y={at.y - (children ? 10 : -12)} size={34} muted={dashed}>
        {name}
      </Text>
      {children}
    </g>
  );
}

function ToolsScene({ frame }: { frame: number }) {
  const t = move(frame, 30);
  const stay = staying(frame, TOOLS.frames);
  const agent = { x: lerp(SMALL_AGENT.x, BIG_AGENT.x, t), y: lerp(SMALL_AGENT.y, BIG_AGENT.y, t), scale: lerp(SMALL_AGENT.scale, BIG_AGENT.scale, t) };
  // Wires run down a trunk between the boxes: across to the top row, along a
  // bus under it to the bottom row, so none crosses a box.
  const trunk = BIG_AGENT.x;
  const bus = (TOOL_AT.lookup.y + TOOL_AT.escalate.y) / 2;
  const route = (to: { x: number; y: number }) => {
    const start = { x: trunk, y: BIG_AGENT.y + 70 };
    if (to.y === TOOL_AT.lookup.y) {
      const side = to.x < trunk ? to.x + TOOL.w / 2 : to.x - TOOL.w / 2;
      return [start, { x: trunk, y: to.y }, { x: side, y: to.y }];
    }
    return [start, { x: trunk, y: bus }, { x: to.x, y: bus }, { x: to.x, y: to.y - TOOL.h / 2 }];
  };
  const along = (points: { x: number; y: number }[], p: number) => {
    const lengths = points.slice(1).map((b, i) => Math.hypot(b.x - points[i].x, b.y - points[i].y));
    let left = p * lengths.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lengths.length; i++) {
      if (left <= lengths[i]) return { x: lerp(points[i].x, points[i + 1].x, left / lengths[i]), y: lerp(points[i].y, points[i + 1].y, left / lengths[i]) };
      left -= lengths[i];
    }
    return points[points.length - 1];
  };
  const wire = (to: { x: number; y: number }, at: number) => (
    <polyline points={route(to).map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={color('edge')} strokeWidth={4} strokeLinejoin="round" opacity={show(frame, at)} />
  );
  // A call to unlock a flagged account: the tool refuses, then the agent escalates.
  const call = (to: { x: number; y: number }, at: number) => {
    const p = progress(frame, at, at + 26, Easing.inOut(Easing.quad));
    if (p <= 0 || frame > at + 40) return null;
    const q = along(route(to), p);
    return <circle cx={q.x} cy={q.y} r={14} fill={color('added')} />;
  };
  const refused = show(frame, TOOLS.refuse + 24, 8) * (1 - show(frame, TOOLS.trust - 20, 14));
  const escalated = show(frame, TOOLS.refuse + 96, 10);
  return (
    <Stage>
      <g opacity={stay}>
        {wire(TOOL_AT.lookup, 30)}
        {wire(TOOL_AT.unlock, 36)}
        {wire(TOOL_AT.escalate, 42)}
        <Tool at={TOOL_AT.lookup} name="Look up account" opacity={show(frame, 30)} />
        <Tool at={TOOL_AT.unlock} name="Send unlock steps" stroke={interpolateColors(refused, [0, 1], ['#64748b', '#e76f51'])} opacity={show(frame, 36)}>
          <g opacity={show(frame, 60)}>
            <g transform={`translate(${TOOL_AT.unlock.x - 150} ${TOOL_AT.unlock.y + 36}) scale(1.3)`}>
              <Lock x={0} y={-6} />
            </g>
            <Text x={TOOL_AT.unlock.x - 124} y={TOOL_AT.unlock.y + 46} size={28} weight={500} muted anchor="start">
              Checks the flag first
            </Text>
          </g>
        </Tool>
        <Tool at={TOOL_AT.escalate} name="Escalate to security" stroke={interpolateColors(escalated, [0, 1], ['#64748b', '#2a9d8f'])} opacity={show(frame, 42)}>
          <g opacity={escalated}>
            <Grade x={TOOL_AT.escalate.x} y={TOOL_AT.escalate.y + 38} ok r={20} />
          </g>
        </Tool>
        {call(TOOL_AT.unlock, TOOLS.refuse + 4)}
        {call(TOOL_AT.escalate, TOOLS.refuse + 76)}
        {/* The refusal, as the agent reads it. */}
        <g style={rise(refused)}>
          <rect x={560} y={520} width={460} height={78} rx={14} fill="#fbe3dc" />
          <Text x={790} y={570} size={30}>
            “Flagged: escalate instead.”
          </Text>
        </g>
        <Tool at={TOOL_AT.close} name="Close account" dashed opacity={show(frame, TOOLS.trust + 8, 14)}>
          <Text x={TOOL_AT.close.x} y={TOOL_AT.close.y + 40} size={28} weight={500} muted>
            Not given
          </Text>
        </Tool>
      </g>
      <Agent x={agent.x} y={agent.y} scale={agent.scale} typing={progress(frame, 30, 120)} />
    </Stage>
  );
}

/* Scene 6: where the experts' feedback goes, and what one agent is quickest to. */

const RULES = ['Never ask for what we can find.', 'Locked: unlock link, or security if flagged.'];
const CARD = { x: 110, y: 40, w: 860, h: 480 };
const PROMPT_AGENT = { x: CARD.x + 76, y: CARD.y + 74, scale: 1.6 };

function CloseScene({ frame }: { frame: number }) {
  const t = move(frame);
  const card = show(frame, 14, 14);
  return (
    <Stage>
      <g opacity={card}>
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={28} fill={color('node-bg')} stroke={color('edge')} strokeWidth={3} />
        <Text x={CARD.x + 140} y={CARD.y + 86} size={34} anchor="start">
          Skill: locked accounts
        </Text>
        {[0, 1, 2].map((k) => (
          <rect key={k} x={CARD.x + 50} y={CARD.y + 150 + 44 * k} width={[620, 700, 520][k]} height={18} rx={9} fill={color('edge')} />
        ))}
      </g>
      <Agent x={lerp(BIG_AGENT.x, PROMPT_AGENT.x, t)} y={lerp(BIG_AGENT.y, PROMPT_AGENT.y, t)} scale={lerp(BIG_AGENT.scale, PROMPT_AGENT.scale, t)} />
      {RULES.map((rule, k) => {
        const y = CARD.y + 300 + 84 * k;
        return (
          <g key={rule} style={rise(show(frame, CLOSE.rules + 10 + 26 * k, 14))}>
            <rect x={CARD.x + 36} y={y - 44} width={CARD.w - 72} height={70} rx={12} fill="#fde8c8" />
            <Comment x={CARD.x + 76} y={y - 9} scale={1.3} />
            <Text x={CARD.x + 120} y={y + 2} size={32} anchor="start">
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
      [0, 'Build an LLM automation as one agent, and put the guardrails in its tools.'],
      [DEFINE.words, 'In a workflow, code decides the next step. In an agent, the model does.'],
    ],
  },
  {
    frames: WORKFLOW.frames,
    draw: (frame) => <WorkflowScene frame={frame} />,
    captions: [
      [0, 'Early 2026, I built a support automation as a workflow.'],
      [WORKFLOW.flag, 'For a locked account, code checked the security flag before any unlock, every time.'],
    ],
  },
  {
    frames: GRID.frames,
    draw: (frame) => <GridScene frame={frame} />,
    carry: true,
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
      [POSTS_BEATS.today, 'Today I’d build it as one agent.'],
    ],
  },
  {
    frames: TOOLS.frames,
    draw: (frame) => <ToolsScene frame={frame} />,
    carry: true,
    captions: [
      [0, 'A workflow doesn’t make a model reliable. What must always happen goes inside the tool.'],
      [TOOLS.refuse, 'Asked to unlock a flagged account, the tool refuses and tells the agent why.'],
      [TOOLS.trust, 'And the agent only gets tools I’d trust it with.'],
    ],
  },
  {
    frames: CLOSE.frames,
    draw: (frame) => <CloseScene frame={frame} />,
    carry: true,
    captions: [
      [0, 'How to handle a request goes in a skill, and a good model follows a well-written one.'],
      [CLOSE.rules, 'An expert’s rejection becomes a line in that skill, not a new branch.'],
      [CLOSE.shadow, 'And one agent is the quickest way to get experts grading real drafts.'],
    ],
  },
];

const VIDEO = sequence(SCENES);

export const WORKFLOW_AGENT_VIDEO = {
  width: W,
  height: H,
  frames: VIDEO.frames,
  /** The frame LinkedIn shows before the video plays: both words, under the position. */
  cover: DEFINE.words - 4,
};

/** `at` shows one frame, for the cover. */
export const WorkflowAgentVideo = ({ at }: { at?: number }) => {
  const current = useCurrentFrame();
  return <Video title="Workflow or Agent" video={VIDEO} frame={at ?? current} />;
};

/** The cover LinkedIn shows before the video plays. */
export const WorkflowAgentVideoCover = () => <WorkflowAgentVideo at={WORKFLOW_AGENT_VIDEO.cover} />;
