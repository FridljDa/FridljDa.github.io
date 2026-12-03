/**
 * The figures of scrap-conditional-independence:
 *
 * - line: the production line, orders of three ball types passing four
 *   machines that record signals, and good balls and scrap at the end.
 * - evidence: per hypothesis, the GCM's p-value against the highest weight the
 *   models give the signal, in four quadrants.
 * - m2-card, m3-card: one card per hypothesis, its evidence as filled,
 *   half-filled or empty balls, what could explain it instead, and the next
 *   step.
 * - m2-*, m3-*: the three figures every hypothesis section shows (X against
 *   Y, the residuals, X per ball type), drawn in GcmFigures.tsx from the same
 *   simulated orders as generalised-covariance-measure.
 *
 * All data are made up; the post says so once. Drawn in the style of the
 * site's other figures (palette, icons, short labels); the prose explains
 * them. Static: rendered on the server, no JavaScript. ScrapFigure.astro wraps
 * them.
 */
import type { ComponentType, ReactNode } from 'react';
import { color, edgePath, Ball, Gauge, Grade, PALETTE, type BallKind } from '../remotion/shared';
import { ArrowMarker } from './map-parts';
import { HYPOTHESES, formatP, hypothesisByType, hypothesisRaw, hypothesisResiduals } from './GcmFigures';

/**
 * One color per ball type, the same in every figure and both themes. Checked
 * with the dataviz palette validator on #ffffff and #111827: the site's
 * PALETTE has no three hues that stay apart under color blindness, and green,
 * red and amber mean good, scrap and look-here.
 */
const BALLS: Record<BallKind, { label: string; fill: string }> = {
  football: { label: 'Football', fill: '#2563eb' },
  volleyball: { label: 'Volleyball', fill: '#c06c9b' },
  basketball: { label: 'Basketball', fill: '#b8860b' },
};
const KINDS = Object.keys(BALLS) as BallKind[];

function Svg({ viewBox, label, children }: { viewBox: string; label: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} style={{ display: 'block', width: '100%', height: 'auto', fontFamily: 'inherit' }}>
      {children}
    </svg>
  );
}

/** A variable as the post writes it: italic, with an optional subscript. */
const Var = ({ name, sub }: { name: string; sub?: string }) => (
  <>
    <tspan fontStyle="italic">{name}</tspan>
    {sub && (
      <tspan dy="0.3em" fontSize="0.7em" fontStyle={/\d/.test(sub) ? undefined : 'italic'}>
        {sub}
      </tspan>
    )}
  </>
);

const LineDescription =
  'The production line: orders of footballs, volleyballs and basketballs pass machines M1 to M4 in turn. Each machine records signals X, such as run times, temperatures and pressures. At the end of the line, balls are either good or scrap.';

function Line() {
  const arrow = 'scrap-line-arrow';
  const machine = { w: 72, h: 52, y: 80, left: (k: number) => 112 + k * 92 };
  return (
    <Svg viewBox="0 0 560 190" label={LineDescription}>
      <defs>
        <ArrowMarker id={arrow} />
      </defs>

      {KINDS.map((kind, i) => (
        <Ball key={kind} kind={kind} fill={BALLS[kind].fill} x={46} y={46 + i * 34} scale={0.85} />
      ))}
      <text x={50} y={162} textAnchor="middle" fontSize={16} fontWeight={600} fill={color('text')}>
        Ball type
      </text>

      <path d={`M68,${machine.y} H${machine.left(0) - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      {[0, 1, 2, 3].map((k) => {
        const x = machine.left(k);
        const cx = x + machine.w / 2;
        return (
          <g key={k}>
            {k > 0 && (
              <path d={`M${x - 20},${machine.y} H${x - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
            )}
            <rect x={x} y={machine.y - machine.h / 2} width={machine.w} height={machine.h} rx={9} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} />
            <text x={cx} y={machine.y} dy="0.35em" textAnchor="middle" fontSize={20} fontWeight={600} fill={color('text')}>
              M{k + 1}
            </text>
            <line x1={cx} x2={cx} y1={machine.y + machine.h / 2} y2={125} stroke={color('node-border')} strokeWidth={2} />
            <Gauge x={cx} y={136} />
          </g>
        );
      })}

      <text x={machine.left(0) + (3 * 92 + machine.w) / 2} y={176} textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        Signals <Var name="X" />
      </text>

      {[50, 110].map((y) => (
        <path key={y} d={edgePath({ x: 460, y: machine.y }, { x: 490, y })} fill="none" stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      ))}
      <Grade ok x={506} y={50} r={12} />
      <text x={506} y={26} textAnchor="middle" fontSize={16} fontWeight={600} fill={color('text')}>
        Good
      </text>
      <Grade ok={false} x={506} y={110} r={12} />
      <text x={506} y={146} textAnchor="middle" fontSize={16} fontWeight={600} fill={color('text')}>
        Scrap
      </text>
    </Svg>
  );
}


/* The map */

interface Axis {
  min: number;
  max: number;
  ticks: number[];
  format: (v: number) => string;
  label: string;
}

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function scales(box: Box, x: Axis, y: Axis) {
  return {
    sx: (v: number) => box.left + ((v - x.min) / (x.max - x.min)) * (box.right - box.left),
    sy: (v: number) => box.bottom - ((v - y.min) / (y.max - y.min)) * (box.bottom - box.top),
  };
}

/** Hairline gridlines at the y ticks, tick labels, and both axis titles. */
function Axes({ box, x, y }: { box: Box; x: Axis; y: Axis }) {
  const { sx, sy } = scales(box, x, y);
  return (
    <g fontSize={16} fill={color('muted')}>
      {y.ticks.map((t) => (
        <g key={t}>
          <line x1={box.left} x2={box.right} y1={sy(t)} y2={sy(t)} stroke={color('edge')} strokeWidth={1} />
          <text x={box.left - 8} y={sy(t)} dy="0.35em" textAnchor="end">
            {y.format(t)}
          </text>
        </g>
      ))}
      {x.ticks.map((t) => (
        <text key={t} x={sx(t)} y={box.bottom + 22} textAnchor="middle">
          {x.format(t)}
        </text>
      ))}
      <text x={(box.left + box.right) / 2} y={box.bottom + 50} textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        {x.label}
      </text>
      <text x={4} y={box.top - 18} fontSize={17} fontWeight={600} fill={color('text')}>
        {y.label}
      </text>
    </g>
  );
}

const percent = (v: number) => `${v}%`;
/** p-value ticks on a log scale, by their log10. */
const P_TICK: Record<number, string> = { 0: '1', [-2]: '0.01', [-4]: '0.0001', [-6]: '10⁻⁶', [-8]: '10⁻⁸' };

/**
 * The evidence per hypothesis, as the post's table gives it: the signal's GCM
 * p-value (plotted as -log10 p), the highest weight it gets in any of the six
 * attributions (percent of the attribution's total), and the priority the post
 * gives it. `side` places the label.
 */
type Priority = 'A' | 'B' | 'C' | 'none';
const { m2: M2, m3: M3 } = HYPOTHESES;
const EVIDENCE: { label: string; p: number; weight: number; priority: Priority; side: 'left' | 'right' | 'above' }[] = [
  { label: 'M2 temperature', p: M2.p, weight: 11, priority: 'A', side: 'left' },
  { label: 'Wait M2→M3', p: 0.0002, weight: 5.5, priority: 'A', side: 'above' },
  { label: 'Run time M3', p: 0.0015, weight: 14, priority: 'A', side: 'left' },
  { label: 'Batch size', p: 0.04, weight: 8.5, priority: 'B', side: 'right' },
  { label: 'M3 temperature', p: M3.p, weight: 12, priority: 'B', side: 'right' },
  { label: 'Outside temp.', p: 0.7, weight: 7, priority: 'B', side: 'right' },
  { label: 'Hall temp.', p: 0.17, weight: 2.8, priority: 'B', side: 'right' },
  { label: 'Glue temp.', p: 0.06, weight: 0.5, priority: 'B', side: 'right' },
  { label: 'M2 unit', p: 0.03, weight: 2, priority: 'B', side: 'right' },
  { label: 'Rework', p: 0.28, weight: 4.5, priority: 'C', side: 'right' },
  { label: 'Start hour', p: 0.02, weight: 3.5, priority: 'C', side: 'right' },
  { label: 'Spin speed', p: 0.7, weight: 1.2, priority: 'none', side: 'right' },
];
/** 5%, and the Benjamini–Hochberg cut over the 14 hypotheses: three pass, so 3 · 0.05 / 14. */
const RAW = 0.05;
const CORRECTED = (3 * 0.05) / 14;
/** Weight from which the models count as relying on a signal. */
const RELIED = 5;
const PRIORITY: Record<Priority, { label: string; fill: string }> = {
  A: { label: 'A', fill: color('ok') },
  B: { label: 'B', fill: PALETTE[2] },
  C: { label: 'C', fill: color('muted') },
  none: { label: 'No finding', fill: 'none' },
};

const EvidenceDescription = `Evidence per hypothesis. Horizontally, the signal's p-value from the GCM on a log scale, from 1 to 10⁻⁸, with a dotted line at 0.05 and a dashed line at the cut Benjamini–Hochberg sets over the 14 hypotheses, ${CORRECTED.toFixed(4)}. Vertically, the highest weight the models give the signal, from 0 to 15%. The top right quadrant, where both point, is shaded. ${EVIDENCE.map((e) => `${e.label}: p ${formatP(e.p)}, ${e.weight}%, priority ${e.priority === 'none' ? 'none' : e.priority}.`).join(' ')}`;

function Evidence() {
  const box = { left: 64, top: 48, right: 520, bottom: 320 };
  const x: Axis = { min: 0, max: 8, ticks: [0, 2, 4, 6, 8], format: (v) => P_TICK[-v], label: 'p-value from the GCM' };
  const y: Axis = { min: 0, max: 18, ticks: [0, 5, 10, 15], format: percent, label: 'Highest model weight' };
  const { sx, sy } = scales(box, x, y);
  const place = { left: { dx: -10, dy: 0, anchor: 'end' }, right: { dx: 10, dy: 0, anchor: 'start' }, above: { dx: 0, dy: -16, anchor: 'middle' } } as const;
  return (
    <Svg viewBox="0 0 560 410" label={EvidenceDescription}>
      <rect x={sx(-Math.log10(RAW))} y={box.top} width={box.right - sx(-Math.log10(RAW))} height={sy(RELIED) - box.top} fill={color('edge')} fillOpacity={0.4} />
      <Axes box={box} x={x} y={y} />
      <line x1={sx(-Math.log10(RAW))} x2={sx(-Math.log10(RAW))} y1={box.top} y2={box.bottom} stroke={color('node-border')} strokeWidth={1.5} strokeDasharray="2 4" />
      <line x1={sx(-Math.log10(CORRECTED))} x2={sx(-Math.log10(CORRECTED))} y1={box.top} y2={box.bottom} stroke={color('node-border')} strokeWidth={1.5} strokeDasharray="7 5" />
      <g fontSize={14} fill={color('muted')}>
        <text x={sx(-Math.log10(RAW)) - 4} y={box.top - 8} textAnchor="end">
          p = 0.05
        </text>
        <text x={sx(-Math.log10(CORRECTED)) + 4} y={box.top - 8} textAnchor="start">
          BH cut
        </text>
        <text x={box.left + 8} y={box.top + 18}>
          Models only
        </text>
        <text x={box.right - 8} y={box.top + 18} textAnchor="end">
          Both
        </text>
        <text x={box.right - 8} y={box.bottom - 10} textAnchor="end">
          Test only
        </text>
      </g>
      {EVIDENCE.map((e) => {
        const p = place[e.side];
        const { fill } = PRIORITY[e.priority];
        return (
          <g key={e.label}>
            <circle cx={sx(-Math.log10(e.p))} cy={sy(e.weight)} r={7} fill={fill === 'none' ? color('surface') : fill} stroke={fill === 'none' ? color('muted') : color('surface')} strokeWidth={fill === 'none' ? 2 : 1.5} />
            <text x={sx(-Math.log10(e.p)) + p.dx} y={sy(e.weight) + p.dy} dy="0.35em" textAnchor={p.anchor} fontSize={15} fill={color('text')}>
              {e.label}
            </text>
          </g>
        );
      })}
      <g fontSize={15} fill={color('text')}>
        {(Object.keys(PRIORITY) as Priority[]).map((key, i) => {
          const { label, fill } = PRIORITY[key];
          const cx = 150 + i * 90;
          return (
            <g key={key}>
              <circle cx={cx} cy={396} r={7} fill={fill === 'none' ? color('surface') : fill} stroke={fill === 'none' ? color('muted') : 'none'} strokeWidth={2} />
              <text x={cx + 12} y={396} dy="0.35em">
                {label}
              </text>
            </g>
          );
        })}
      </g>
    </Svg>
  );
}


/* The cards */

/** How far a piece of evidence holds: a filled, half-filled or empty ball. */
type Level = 1 | 0.5 | 0;

function Pip({ x, y, level }: { x: number; y: number; level: Level }) {
  const r = 8;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={level === 1 ? color('text') : color('surface')} stroke={color('text')} strokeWidth={1.8} />
      {level === 0.5 && <path d={`M${x},${y - r} A${r},${r} 0 0 1 ${x},${y + r} Z`} fill={color('text')} />}
    </g>
  );
}

interface Card {
  claim: string;
  priority: Priority;
  rows: [string, Level, string][];
  instead: string;
  next: string;
}

const level = (p: number): Level => (p < 0.05 ? 1 : p < 0.2 ? 0.5 : 0);
const CARDS: Card[] = [
  {
    claim: 'Hotter M2, more scrap',
    priority: 'A',
    rows: [
      ['Test given Z', level(M2.p), `p ${formatP(M2.p)}`],
      ['Model weight', 1, 'rank 3'],
      ['Orders with a value', 1, `${M2.n} of 90`],
      ['Without outliers', level(M2.pTrimmed), `p ${formatP(M2.pTrimmed)}`],
    ],
    instead: 'raw-material batch',
    next: 'ask why M2 runs hot',
  },
  {
    claim: 'Hotter M3, more scrap',
    priority: 'B',
    rows: [
      ['Test given Z', level(M3.p), `p ${formatP(M3.p)}`],
      ['Model weight', 1, 'rank 1'],
      ['Orders with a value', 0.5, `${M3.n} of 90`],
      ['Without outliers', level(M3.pTrimmed), `p ${formatP(M3.pTrimmed)}`],
    ],
    instead: 'flips with the ball type',
    next: 'test per ball type',
  },
];

/** One hypothesis card. */
function hypothesisCard(card: Card) {
  const description = `Hypothesis card, priority ${card.priority}: ${card.claim}. Four rows of evidence, each with a filled, half-filled or empty ball: ${card.rows.map(([label, l, value]) => `${label}, ${value} (${l === 1 ? 'filled' : l === 0.5 ? 'half' : 'empty'})`).join('; ')}. Could also be: ${card.instead}. Next: ${card.next}.`;
  const Figure = () => {
    const [x, y, w, h] = [8, 6, 300, 282];
    const badge = PRIORITY[card.priority];
    return (
      <Svg viewBox="0 0 316 294" label={description}>
        <rect x={x} y={y} width={w} height={h} rx={10} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} />
        <text x={x + 16} y={y + 30} fontSize={16} fontWeight={700} fill={color('text')}>
          {card.claim}
        </text>
        <circle cx={x + w - 24} cy={y + 25} r={13} fill={badge.fill} />
        <text x={x + w - 24} y={y + 25} dy="0.35em" textAnchor="middle" fontSize={15} fontWeight={700} fill={color('surface')}>
          {badge.label}
        </text>
        <line x1={x + 16} x2={x + w - 16} y1={y + 48} y2={y + 48} stroke={color('edge')} />
        {card.rows.map(([label, level, value], j) => {
          const ry = y + 76 + j * 32;
          return (
            <g key={label} fontSize={15}>
              <Pip x={x + 26} y={ry} level={level} />
              <text x={x + 44} y={ry} dy="0.35em" fill={color('text')}>
                {label}
              </text>
              <text x={x + w - 16} y={ry} dy="0.35em" textAnchor="end" fill={color('muted')}>
                {value}
              </text>
            </g>
          );
        })}
        <line x1={x + 16} x2={x + w - 16} y1={y + 200} y2={y + 200} stroke={color('edge')} />
        <text x={x + 16} y={y + 226} fontSize={14} fill={color('muted')}>
          Could also be: <tspan fill={color('text')}>{card.instead}</tspan>
        </text>
        <text x={x + 16} y={y + 256} fontSize={15} fontWeight={600} fill={color('text')}>
          Next: {card.next}
        </text>
      </Svg>
    );
  };
  return { component: Figure, description, width: 340 };
}

/**
 * `width` caps the figure on wide screens, about its own size, so its type
 * doesn't grow past the post's body text.
 */
export const FIGURES = {
  line: { component: Line, description: LineDescription, width: 600 },
  evidence: { component: Evidence, description: EvidenceDescription, width: 600 },
  'm2-card': hypothesisCard(CARDS[0]),
  'm3-card': hypothesisCard(CARDS[1]),
  'm2-raw': hypothesisRaw('m2'),
  'm2-residuals': hypothesisResiduals('m2'),
  'm2-by-type': hypothesisByType('m2'),
  'm3-raw': hypothesisRaw('m3'),
  'm3-residuals': hypothesisResiduals('m3'),
  'm3-by-type': hypothesisByType('m3'),
} satisfies Record<string, { component: ComponentType; description: string; width: number }>;

export type FigureName = keyof typeof FIGURES;
