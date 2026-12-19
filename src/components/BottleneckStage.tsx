/**
 * "The bottleneck moves", drawn for the slides of The Missing Test Suite: the
 * loop as a pipe through three steps (the experts grade, I specify, the code
 * gets written), each as wide as its throughput. Work piles up in front of
 * the narrowest one, and a bottle marked "Bottleneck" sits over it.
 *
 * Three steps, so two <Step> clicks, as on TestSuiteStage.tsx: parts carry
 * `data-on="first-last"` and the presentation page sets `is-on` on them.
 *
 * 0. I write the code: one actor, me coding, and one step for both, as
 *    narrow as the code; fixes pile up in front of it.
 * 1. A coding agent writes it: my step splits in two, me sliding with
 *    Specify and the coding agent coming out from behind with Code. The pinch widens,
 *    but it is still the narrowest; fewer fixes wait.
 * 2. Fixes are ready by morning: the code step opens wide, its pile drains,
 *    the pill slides over to the experts and ungraded drafts pile up there.
 *
 * Widths and moves are CSS transitions (bottleneck-stage.css).
 */
import type { CSSProperties, ReactNode } from 'react';
import { color, Agent, Developer, Experts, Me } from '../remotion/shared';

type Range = readonly [number, number?];
const on = (ranges: Range[], className: string) => ({
  'data-on': ranges.map(([a, b]) => `${a}-${b ?? ''}`).join(','),
  className: [className, ranges.some(([a, b = Infinity]) => a <= 0 && 0 <= b) && 'is-on'].filter(Boolean).join(' '),
});

// The geometry and the parts below are exported for the LinkedIn video
// (src/remotion/TestSuiteVideo.tsx), which draws the same figure frame by frame.
export const PIPE = { y: 310, h: 76, from: 40, to: 1100 };
export const GATE_W = 64;
const WALL_H = 156;
export const X = { expert: 300, me: 600, coder: 900 };
/** The code step's slot while I write the code; the coding agent widens it (bottleneck-stage.css). */
const CODE_SLOT = 20;
/** Where my one step stands while I still write the code, between the two it splits into. */
export const MINE = (X.me + X.coder) / 2;
/** Moves a part from my one step to its own when I split (bn-split in bottleneck-stage.css). */
const split = (x: number, className = 'bn-split') => ({
  ...on([[1]], className),
  style: { '--from': `${MINE - x}px` } as CSSProperties,
});
export const TICKET = { w: 24, h: 32, gap: 34 };
/** Where a coded fix leaves the pipe, and how far the queue moves up when two leave. */
export const EXIT = PIPE.to - 24;
const ADVANCE = 2 * TICKET.gap;

/**
 * A ticket waiting in the pipe: a small card with two lines of text. While
 * off, it sits `shift` pixels along the pipe (bottleneck-stage.css): out
 * through the right end for a fix that got coded, back at the pipe's start
 * for a draft yet to arrive. `delay` staggers a queue's tickets.
 */
function Ticket({ x, ranges, tone, shift, delay }: { x: number; ranges: Range[]; tone: 'fix' | 'draft'; shift: number; delay: number }) {
  const y = PIPE.y - TICKET.h / 2;
  const line = tone === 'fix' ? color('added') : color('node-border');
  const style = { '--shift': `${shift}px`, '--delay': `${delay}s` } as CSSProperties;
  return (
    <g {...on(ranges, `fade bn-ticket ${tone}`)} style={style}>
      <rect x={x - TICKET.w / 2} y={y} width={TICKET.w} height={TICKET.h} rx={3} fill={color('surface')} stroke={color('node-border')} strokeWidth={2} />
      <line x1={x - 7} x2={x + 7} y1={y + 10} y2={y + 10} stroke={line} strokeWidth={2.5} strokeLinecap="round" />
      <line x1={x - 7} x2={x + 3} y1={y + 18} y2={y + 18} stroke={line} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

/**
 * A step of the loop: a wall across the pipe with a slot `h` high, as wide as
 * what the step gets through. `slot` wraps the slot, for the code step's
 * widening.
 */
export function Gate({ x, h, slot = (r) => r }: { x: number; h: number; slot?: (rect: ReactNode) => ReactNode }) {
  return (
    <g>
      <rect x={x - GATE_W / 2} y={PIPE.y - WALL_H / 2} width={GATE_W} height={WALL_H} rx={10} fill={color('node-border')} opacity={0.8} />
      {slot(<rect className="bn-slot" x={x - GATE_W / 2 - 1} y={PIPE.y - h / 2} width={GATE_W + 2} height={h} fill={color('node-bg')} />)}
    </g>
  );
}

/**
 * The bottleneck marker: a bottle on its side, the word on its label and its
 * neck pointing the way work flows. 244 wide, 50 high, centred on (x, y).
 */
const BOTTLE =
  'M-122,-13 Q-122,-25 -110,-25 L52,-25 Q70,-25 80,-12 Q86,-8 94,-8 L108,-8 L108,8 L94,8 Q86,8 80,12 Q70,25 52,25 L-110,25 Q-122,25 -122,13 Z';
export const Bottle = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={BOTTLE} fill={color('warn')} />
    <rect x={108} y={-11} width={14} height={22} rx={3} fill="#1f2937" />
    <text x={-30} dy="0.35em" textAnchor="middle" fontSize={22} fontWeight={700} fill="#1f2937">
      Bottleneck
    </text>
  </g>
);

const Label = ({ x, y, children }: { x: number; y: number; children: ReactNode }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={24} fontWeight={600} fill={color('text')}>
    {children}
  </text>
);

const Step = ({ x, children }: { x: number; children: string }) => (
  <text x={x} y={PIPE.y + 116} textAnchor="middle" fontSize={22} fontWeight={600} fill={color('muted')}>
    {children}
  </text>
);

export function BottleneckStage() {
  // Fixes queue right in front of the code step, drafts in front of the experts'.
  const fixes = [0, 1, 2, 3].map((i) => X.coder - GATE_W / 2 - 26 - i * TICKET.gap);
  const drafts = [0, 1, 2, 3, 4].map((i) => X.expert - GATE_W / 2 - 26 - i * TICKET.gap);
  return (
    <div className="bn-stage">
      <svg
        viewBox="0 0 1136 440"
        role="img"
        aria-label="The loop as a pipe: the experts grade, then I specify and write the code. My step is the narrowest and fixes pile up in front of it, marked as the bottleneck. A coding agent takes the code over, splitting my step in two: I specify, it codes. It widens the code step, but at first it stays the narrowest. Once fixes are ready by morning it opens wide, its pile drains, and the bottleneck moves to the experts, where ungraded drafts now pile up."
      >
        <defs>
          <marker id="bn-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 Z" fill={color('node-border')} />
          </marker>
        </defs>

        {/* The pipe. */}
        <rect x={PIPE.from} y={PIPE.y - PIPE.h / 2} width={PIPE.to - PIPE.from} height={PIPE.h} fill={color('node-bg')} />
        <line x1={PIPE.from} x2={PIPE.to} y1={PIPE.y - PIPE.h / 2} y2={PIPE.y - PIPE.h / 2} stroke={color('edge')} strokeWidth={2} />
        <line x1={PIPE.from} x2={PIPE.to} y1={PIPE.y + PIPE.h / 2} y2={PIPE.y + PIPE.h / 2} stroke={color('edge')} strokeWidth={2} />
        <line x1={PIPE.to - 40} x2={PIPE.to + 26} y1={PIPE.y} y2={PIPE.y} stroke={color('node-border')} strokeWidth={3} markerEnd="url(#bn-arrow)" />
        <text x={PIPE.from} y={PIPE.y + 116} fontSize={20} fill={color('muted')}>
          Drafts in
        </text>
        <text x={PIPE.to} y={PIPE.y + 116} textAnchor="end" fontSize={20} fill={color('muted')}>
          Fixes out
        </text>

        {/* The steps, each as wide as what it gets through. Mine start as one,
            as narrow as the code; with the coding agent it splits in two. */}
        <Gate x={X.expert} h={52} />
        <Step x={X.expert}>Grade</Step>
        <g {...split(X.me)}>
          <Gate x={X.me} h={96} />
          <g {...on([[1]], 'fade')}>
            <Step x={X.me}>Specify</Step>
          </g>
        </g>
        <g {...split(X.coder)}>
          <Gate
            x={X.coder}
            h={CODE_SLOT}
            slot={(rect) => (
              <g {...on([[1]], 'bn-widen one')}>
                <g {...on([[2]], 'bn-widen two')}>{rect}</g>
              </g>
            )}
          />
          <g {...on([[1]], 'fade')}>
            <Step x={X.coder}>Code</Step>
          </g>
        </g>
        <g {...on([[0, 0]], 'fade')}>
          <Step x={MINE}>Specify & code</Step>
        </g>

        {/* What waits. */}
        {/* The front two fixes leave first, through the code step and out;
            the two behind move up, and leave on the last step. */}
        <g {...split(X.coder)}>
          {fixes.slice(0, 2).map((x, i) => (
            <Ticket key={x} x={x} tone="fix" ranges={[[0, 0]]} shift={EXIT - x} delay={i * 0.15} />
          ))}
          {fixes.slice(2).map((x, i) => (
            <g key={x} {...on([[1]], 'bn-advance')}>
              <Ticket x={x} tone="fix" ranges={[[0, 1]]} shift={EXIT - x - ADVANCE} delay={i * 0.15} />
            </g>
          ))}
        </g>
        {drafts.map((x, i) => (
          <Ticket key={x} x={x} tone="draft" ranges={[[2]]} shift={PIPE.from + 16 - x} delay={0.8 + i * 0.15} />
        ))}

        {/* Who does each step. */}
        <Experts x={X.expert} y={118} scale={1.5} />
        <Label x={X.expert} y={182}>
          Experts
        </Label>
        {/* Me, coding, over both my steps; then the coding agent splits off
            from behind, and I keep Specify. */}
        <g {...split(X.coder, 'bn-split coder')}>
          <Agent x={X.coder} y={118} scale={1.6} typing={1} />
          <Label x={X.coder} y={182}>
            Coding agent
          </Label>
        </g>
        <g {...split(X.me)}>
          <g {...on([[0, 0]], 'fade')}>
            <Developer x={X.me} y={118} scale={1.6} />
            <Label x={X.me} y={182}>
              Me, coding
            </Label>
          </g>
          <g {...on([[1]], 'fade')}>
            <Me x={X.me} y={118} scale={1.6} />
            <Label x={X.me} y={182}>
              Me
            </Label>
          </g>
        </g>

        {/* The bottleneck: one bottle, and it moves. */}
        <g {...split(X.coder)}>
          <g {...on([[2]], 'bn-pill')}>
            {/* Its label, 30 left of its centre, right over the actor. */}
            <Bottle x={X.coder + 30} y={37} />
          </g>
        </g>
      </svg>
    </div>
  );
}

/** How many <Step> clicks the slide needs. */
export const STEP_COUNT = 2;
