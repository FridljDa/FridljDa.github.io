/**
 * The figures of scrap-conditional-independence:
 *
 * - line: the production line, orders of three ball types passing four
 *   machines that record signals, and good balls and scrap at the end.
 * - pooled: orders where temperature tracks scrap across all orders, but not
 *   within any ball type.
 * - question: the given variables Z drive both the signals X and the scrap
 *   rate Y; the post asks whether X and Y are linked beyond that. An
 *   unobserved U can link them too.
 * - interaction: a hypothetical signal whose slope on scrap is positive for
 *   footballs and negative for volleyballs, so the common slope the GCM
 *   estimates is flat.
 * - pipeline: the GCM's five steps, from residuals to Benjamini–Hochberg.
 * - decision: the sorted family p-values against the Benjamini–Hochberg line.
 * - evidence: per signal family, the GCM's family p-value against the highest
 *   weight the models give it, in four quadrants.
 *
 * All data are made up; the post says so once. Drawn in the style of the
 * site's other figures (palette, icons, short labels); the prose explains
 * them. Static: rendered on the server, no JavaScript. ScrapFigure.astro wraps
 * them.
 */
import type { ComponentType, ReactNode } from 'react';
import { color, edgePath, Ball, Gauge, Grade, PALETTE, type BallKind } from '../remotion/shared';
import { ArrowMarker } from './map-parts';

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

const QuestionDescription =
  'Four nodes. The given variables Z, ball type, cover material and season, have arrows to the signals X, process, planning and climate, and to the log scrap rate Y. A dashed arrow with a question mark goes from X to Y: are they linked beyond Z? Below, in grey and dotted, an unobserved U, such as the raw-material batch, has arrows to both X and Y.';

function Question() {
  const arrow = 'scrap-question-arrow';
  const node = { w: 190, h: 58 };
  const z = { x: 260, y: 40 };
  const x = { x: 110, y: 170 };
  const y = { x: 410, y: 170 };
  const u = { x: 260, y: 270 };
  const box = (c: { x: number; y: number }, title: ReactNode, sub: string, faded = false) => (
    <g opacity={faded ? 0.55 : 1}>
      <rect x={c.x - node.w / 2} y={c.y - node.h / 2} width={node.w} height={node.h} rx={9} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} strokeDasharray={faded ? '4 4' : undefined} />
      <text x={c.x} y={c.y - 9} dy="0.35em" textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        {title}
      </text>
      <text x={c.x} y={c.y + 13} dy="0.35em" textAnchor="middle" fontSize={14} fill={color('muted')}>
        {sub}
      </text>
    </g>
  );
  return (
    <Svg viewBox="0 0 520 304" label={QuestionDescription}>
      <defs>
        <ArrowMarker id={arrow} />
      </defs>
      <path d={`M${z.x - 40},${z.y + node.h / 2} L${x.x + 20},${x.y - node.h / 2 - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      <path d={`M${z.x + 40},${z.y + node.h / 2} L${y.x - 20},${y.y - node.h / 2 - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      <path d={`M${x.x + node.w / 2},${x.y} L${y.x - node.w / 2 - 3},${y.y}`} stroke={color('text')} strokeWidth={2} strokeDasharray="6 5" markerEnd={`url(#${arrow})`} />
      <g opacity={0.55}>
        <path d={`M${u.x - 60},${u.y - node.h / 2} L${x.x + 30},${x.y + node.h / 2 + 3}`} stroke={color('node-border')} strokeWidth={2} strokeDasharray="2 4" markerEnd={`url(#${arrow})`} />
        <path d={`M${u.x + 60},${u.y - node.h / 2} L${y.x - 30},${y.y + node.h / 2 + 3}`} stroke={color('node-border')} strokeWidth={2} strokeDasharray="2 4" markerEnd={`url(#${arrow})`} />
      </g>
      <text x={z.x} y={x.y - 14} textAnchor="middle" fontSize={18} fontWeight={700} fill={color('text')}>
        ?
      </text>
      {box(z, <>Given <Var name="Z" /></>, 'ball type, material, season')}
      {box(x, <>Signals <Var name="X" /></>, 'process, planning, climate')}
      {box(y, <>Scrap <Var name="Y" /></>, 'log scrap rate')}
      {box(u, <>Unobserved <Var name="U" /></>, 'e.g. raw-material batch', true)}
    </Svg>
  );
}

/* The charts: made-up orders, the same on every render. */

/** mulberry32: a small seeded generator, so the made-up data never changes. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A standard normal draw (Box–Muller). */
const normal = (rand: () => number) => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

interface Order {
  x: number;
  y: number;
}

/** Least squares: the best straight line through the orders. */
function fit(orders: Order[]) {
  const mean = (f: (o: Order) => number) => orders.reduce((s, o) => s + f(o), 0) / orders.length;
  const mx = mean((o) => o.x);
  const my = mean((o) => o.y);
  const slope = mean((o) => (o.x - mx) * (o.y - my)) / mean((o) => (o.x - mx) ** 2);
  return (x: number) => my + slope * (x - mx);
}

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

/** A dot with the surface ring that keeps it legible where dots overlap. */
const Dot = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <circle cx={x} cy={y} r={4.5} fill={fill} stroke={color('surface')} strokeWidth={1.5} />
);

const percent = (v: number) => `${v}%`;
/** p-value ticks on a log scale, by their log10. */
const P_TICK: Record<number, string> = { 0: '1', [-1]: '0.1', [-2]: '0.01', [-3]: '0.001', [-4]: '0.0001' };
const signed = (v: number) => (v > 0 ? `+${v}` : `${v}`.replace('-', '−'));
const scrapAxis = (max: number): Axis => ({
  min: 0,
  max,
  ticks: Array.from({ length: max / 2 + 1 }, (_, i) => i * 2),
  format: percent,
  label: 'Scrap rate',
});

/** Per ball type: where machine 2's temperature sits, and how much of the order is scrapped. Scrap ignores temperature. */
const POOLED_MIX: Record<BallKind, { temperature: number; scrap: number }> = {
  football: { temperature: 158, scrap: 1.8 },
  volleyball: { temperature: 170, scrap: 3.2 },
  basketball: { temperature: 182, scrap: 4.9 },
};

/** Orders per ball type in the chart, in the proportions of the post's 180, 140 and 80. */
const POOLED_COUNT: Record<BallKind, number> = { football: 36, volleyball: 28, basketball: 16 };

/** Each type's orders with the noise's chance slope taken out, so the best line within a type is exactly flat. */
const POOLED_ORDERS = (() => {
  const rand = random(286);
  return KINDS.flatMap((kind) => {
    const orders = Array.from({ length: POOLED_COUNT[kind] }, () => ({
      kind,
      x: POOLED_MIX[kind].temperature + 3.5 * normal(rand),
      y: POOLED_MIX[kind].scrap + 0.55 * normal(rand),
    }));
    const line = fit(orders);
    const slope = line(1) - line(0);
    const mx = orders.reduce((s, o) => s + o.x, 0) / orders.length;
    return orders.map((o) => ({ ...o, y: o.y - slope * (o.x - mx) }));
  });
})();

const PooledDescription =
  'Orders: scrap rate against the temperature at machine M2, one dot per order, colored and labelled by ball type. Footballs run coolest and have the least scrap, basketballs run hottest and have the most. A dashed line through all orders rises steeply. Within each ball type, the best line, drawn solid in that type\'s color, is flat: once the ball type is known, scrap shows no trend with temperature.';

function Pooled() {
  const box = { left: 56, top: 40, right: 446, bottom: 290 };
  const x: Axis = { min: 148, max: 192, ticks: [150, 160, 170, 180, 190], format: (v) => `${v}`, label: 'Temperature at M2 (°C)' };
  const y = scrapAxis(7);
  const { sx, sy } = scales(box, x, y);

  const xs = POOLED_ORDERS.map((o) => o.x);
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const pooled = fit(POOLED_ORDERS);
  /** Each type's name sits above its cluster, starting at its leftmost order, clear of the next cluster's line. */
  const clusterLabel = (kind: BallKind) => {
    const orders = POOLED_ORDERS.filter((o) => o.kind === kind);
    return { x: Math.min(...orders.map((o) => o.x)), y: sy(Math.max(...orders.map((o) => o.y))) - 16 };
  };

  return (
    <Svg viewBox="0 0 560 352" label={PooledDescription}>
      <Axes box={box} x={x} y={y} />

      {POOLED_ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}

      {KINDS.map((kind) => {
        const orders = POOLED_ORDERS.filter((o) => o.kind === kind);
        const line = fit(orders);
        const a = Math.min(...orders.map((o) => o.x));
        const b = Math.max(...orders.map((o) => o.x));
        const d = `M${sx(a)},${sy(line(a))} L${sx(b)},${sy(line(b))}`;
        return (
          <g key={kind}>
            <path d={d} stroke={color('surface')} strokeWidth={7} strokeLinecap="round" />
            <path d={d} stroke={BALLS[kind].fill} strokeWidth={3} strokeLinecap="round" />
            {kind === 'basketball' && (
              <text x={sx(b) + 8} y={sy(line(b)) + 8} dy="0.35em" fontSize={16} fill={color('text')}>
                Within type
              </text>
            )}
            <text x={sx(clusterLabel(kind).x)} y={clusterLabel(kind).y} fontSize={16} fontWeight={600} fill={BALLS[kind].fill}>
              {BALLS[kind].label}
            </text>
          </g>
        );
      })}

      <path d={`M${sx(lo)},${sy(pooled(lo))} L${sx(hi)},${sy(pooled(hi))}`} stroke={color('text')} strokeWidth={2} strokeDasharray="6 4" />
      <text x={sx(hi) + 8} y={sy(pooled(hi)) - 8} dy="0.35em" fontSize={16} fill={color('text')}>
        All orders
      </text>
    </Svg>
  );
}

/**
 * A hypothetical signal, M3's temperature, each order centred on what Z
 * predicts: scrap rises with temperature in footballs and falls in
 * volleyballs, so the common slope through all orders is about flat.
 */
const GROUPS = {
  long: { label: BALLS.football.label, fill: BALLS.football.fill, slope: 0.09 },
  short: { label: BALLS.volleyball.label, fill: BALLS.volleyball.fill, slope: -0.09 },
};
type Group = keyof typeof GROUPS;
const INTERACTION_ORDERS = (() => {
  const rand = random(7);
  const centred = (['long', 'short'] as Group[]).map((group) => {
    const orders = Array.from({ length: 30 }, () => 3 * normal(rand))
      .filter((x) => Math.abs(x) < 7.5)
      .map((x) => ({ group, x, y: GROUPS[group].slope * x + 0.22 * normal(rand) }));
    const mx = orders.reduce((s, o) => s + o.x, 0) / orders.length;
    const my = orders.reduce((s, o) => s + o.y, 0) / orders.length;
    return orders.map((o) => ({ ...o, x: o.x - mx, y: o.y - my }));
  });
  // Tilt the volleyballs just enough that the two covariances cancel exactly.
  const [long, short] = centred;
  const sum = (orders: { x: number; y: number }[], f: (o: { x: number; y: number }) => number) => orders.reduce((s, o) => s + f(o), 0);
  const tilt = -(sum(long, (o) => o.x * o.y) + sum(short, (o) => o.x * o.y)) / sum(short, (o) => o.x * o.x);
  return [...long, ...short.map((o) => ({ ...o, y: o.y + tilt * o.x }))];
})();

const InteractionDescription =
  'A hypothetical signal: scrap rate against the temperature at M3, both as differences from what the given variables predict. In football orders, scrap rises with temperature; in volleyball orders, it falls. The best line through all orders together, the common slope, is flat: the two covariances cancel.';

function Interaction() {
  const box = { left: 64, top: 40, right: 420, bottom: 290 };
  const x: Axis = { min: -8, max: 8, ticks: [-8, -4, 0, 4, 8], format: signed, label: 'M3 temperature − expected from Z (°C)' };
  const y: Axis = { min: -1, max: 1, ticks: [-1, 0, 1], format: signed, label: 'Scrap rate − expected from Z (percentage points)' };
  const { sx, sy } = scales(box, x, y);
  const common = fit(INTERACTION_ORDERS);
  const lo = Math.min(...INTERACTION_ORDERS.map((o) => o.x));
  const hi = Math.max(...INTERACTION_ORDERS.map((o) => o.x));
  return (
    <Svg viewBox="0 0 560 352" label={InteractionDescription}>
      <Axes box={box} x={x} y={y} />
      {INTERACTION_ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={GROUPS[o.group].fill} />
      ))}
      {(['long', 'short'] as Group[]).map((group) => {
        const orders = INTERACTION_ORDERS.filter((o) => o.group === group);
        const line = fit(orders);
        const a = Math.min(...orders.map((o) => o.x));
        const b = Math.max(...orders.map((o) => o.x));
        const d = `M${sx(a)},${sy(line(a))} L${sx(b)},${sy(line(b))}`;
        return (
          <g key={group}>
            <path d={d} stroke={color('surface')} strokeWidth={7} strokeLinecap="round" />
            <path d={d} stroke={GROUPS[group].fill} strokeWidth={3} strokeLinecap="round" />
            <text x={sx(b) + 10} y={sy(line(b))} dy="0.35em" fontSize={16} fontWeight={600} fill={GROUPS[group].fill}>
              {GROUPS[group].label}
            </text>
          </g>
        );
      })}
      <path d={`M${sx(lo)},${sy(common(lo))} L${sx(hi)},${sy(common(hi))}`} stroke={color('text')} strokeWidth={2} strokeDasharray="6 4" />
      <text x={sx(hi) + 10} y={sy(common(hi))} dy="0.35em" fontSize={16} fill={color('text')}>
        Common slope
      </text>
    </Svg>
  );
}

/**
 * The evidence per signal family, as the post's table gives it: the family's
 * GCM p-value (plotted as -log10 p), the highest weight its strongest column
 * gets in any of the six attributions (percent of the attribution's total),
 * and the priority the post gives it. `side` places the label.
 */
type Priority = 'A' | 'B' | 'C' | 'none';
const EVIDENCE: { label: string; p: number; weight: number; priority: Priority; side: 'left' | 'right' | 'above' }[] = [
  { label: 'Waits M2→M3', p: 0.0002, weight: 5.5, priority: 'A', side: 'above' },
  { label: 'Run times', p: 0.0015, weight: 14, priority: 'A', side: 'left' },
  { label: 'Batch size', p: 0.04, weight: 10, priority: 'B', side: 'right' },
  { label: 'M3 temperature', p: 0.35, weight: 12, priority: 'B', side: 'right' },
  { label: 'Outside climate', p: 0.7, weight: 7, priority: 'B', side: 'right' },
  { label: 'Hall temp.', p: 0.17, weight: 2.8, priority: 'B', side: 'left' },
  { label: 'Glue temperature', p: 0.06, weight: 0.5, priority: 'B', side: 'right' },
  { label: 'M2 unit', p: 0.03, weight: 2, priority: 'B', side: 'right' },
  { label: 'Rework', p: 0.28, weight: 4.5, priority: 'C', side: 'left' },
  { label: 'Start time', p: 0.012, weight: 3.5, priority: 'C', side: 'right' },
  { label: 'Spin speed', p: 0.7, weight: 1.2, priority: 'none', side: 'right' },
];
/** 5%, and the Benjamini–Hochberg cut over the 14 families: two pass, so 2 · 0.05 / 14. */
const RAW = 0.05;
const CORRECTED = (2 * 0.05) / 14;
/** Weight from which the models count as relying on a family. */
const RELIED = 5;
const PRIORITY: Record<Priority, { label: string; fill: string }> = {
  A: { label: 'A', fill: color('ok') },
  B: { label: 'B', fill: PALETTE[2] },
  C: { label: 'C', fill: color('muted') },
  none: { label: 'No finding', fill: 'none' },
};

const EvidenceDescription =
  'Evidence per signal family. Horizontally, the family\'s p-value from the GCM on a log scale, from 1 to 0.0001, with a dotted line at 0.05 and a dashed line at the cut Benjamini–Hochberg sets over the 14 families, 0.0071. Vertically, the highest weight the models give the family, from 0 to 15%. The top right quadrant, where both point, is shaded. In it: waits between M2 and M3 (p 0.0002, 5.5%) and run times (p 0.0015, 14%), both priority A and past the cut, and batch size (p 0.04, 10%), priority B. Top left, models only: M3 temperature (p 0.35, 12%) and outside climate (p 0.7, 7%). Bottom right, test only: start time (p 0.012) and M2 unit (p 0.03). Bottom left: hall temperature, glue temperature, rework and spin speed.';

function Evidence() {
  const box = { left: 64, top: 48, right: 520, bottom: 320 };
  const x: Axis = { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], format: (v) => P_TICK[-v], label: 'Family p-value from the GCM' };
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
        <text x={sx(-Math.log10(RAW))} y={box.top - 8} textAnchor="middle">
          p = 0.05
        </text>
        <text x={sx(-Math.log10(CORRECTED))} y={box.top - 8} textAnchor="middle">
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

const PipelineDescription =
  'The GCM in five steps, left to right: residuals of the signal column and the scrap outcome given Z, cross-fitted over eight blocks of time; their products R_i; a test statistic T per column, with the variance from sums over five consecutive orders; the maximum over a family\'s columns, with its p-value; Benjamini–Hochberg over the 14 families.';

function Pipeline() {
  const arrow = 'scrap-pipeline-arrow';
  const steps: [ReactNode, string][] = [
    ['Residuals', 'given Z'],
    [<>Products <Var name="R" sub="i" /></>, 'per order'],
    [<><Var name="T" /> per column</>, 'block sums'],
    ['Max per family', 'p-value'],
    ['BH over', '14 families'],
  ];
  const w = 114;
  const gap = 14;
  const h = 58;
  const y = 12;
  return (
    <Svg viewBox="0 0 634 82" label={PipelineDescription}>
      <defs>
        <ArrowMarker id={arrow} />
      </defs>
      {steps.map(([title, sub], k) => {
        const x = 4 + k * (w + gap);
        const last = k === steps.length - 1;
        return (
          <g key={k}>
            {k > 0 && <path d={`M${x - gap + 2},${y + h / 2} H${x - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />}
            <rect x={x} y={y} width={w} height={h} rx={9} fill={last ? color('added-bg') : color('node-bg')} stroke={last ? color('added') : color('node-border')} strokeWidth={2} />
            <text x={x + w / 2} y={y + 22} dy="0.35em" textAnchor="middle" fontSize={15} fontWeight={600} fill={color('text')}>
              {title}
            </text>
            <text x={x + w / 2} y={y + 42} dy="0.35em" textAnchor="middle" fontSize={13} fill={color('muted')}>
              {sub}
            </text>
          </g>
        );
      })}
    </Svg>
  );
}

/** All 14 family p-values: the 11 in the post's table and three more without a finding. */
const FAMILY_P = [0.0002, 0.0015, 0.012, 0.03, 0.04, 0.06, 0.17, 0.28, 0.35, 0.55, 0.7, 0.7, 0.8, 0.9];
const BH_LABELS: Record<number, string> = { 1: 'Waits', 2: 'Run times', 3: 'Start time' };

const DecisionDescription =
  'Benjamini–Hochberg over the 14 families. The family p-values, sorted, against their rank from 1 to 14, on a log scale from 0.0001 to 1. A line rises from 0.05/14 at rank 1 to 0.05 at rank 14: the threshold k times 0.05 over 14. The two smallest p-values, waits (0.0002) and run times (0.0015), lie below the line and pass. The third, start time at 0.012, lies above its threshold of 0.0107, and so do all after it.';

function Decision() {
  const box = { left: 72, top: 40, right: 500, bottom: 290 };
  const m = FAMILY_P.length;
  const x: Axis = { min: 0.5, max: m + 0.5, ticks: [1, 2, 3, 5, 10, 14], format: (v) => `${v}`, label: 'Rank k of the family p-value' };
  const y: Axis = { min: -4, max: 0, ticks: [-4, -3, -2, -1, 0], format: (v) => P_TICK[v], label: 'Family p-value' };
  const { sx, sy } = scales(box, x, y);
  const line = (k: number) => Math.log10((k * 0.05) / m);
  const pass = FAMILY_P.filter((p, i) => p <= ((i + 1) * 0.05) / m).length;
  return (
    <Svg viewBox="0 0 560 352" label={DecisionDescription}>
      <Axes box={box} x={x} y={y} />
      <path d={`M${sx(0.5)},${sy(line(0.5))} L${sx(m + 0.5)},${sy(line(m + 0.5))}`} stroke={color('text')} strokeWidth={2} strokeDasharray="7 5" />
      <text x={sx(m + 0.5) - 4} y={sy(line(m + 0.5)) - 12} textAnchor="end" fontSize={15} fill={color('text')}>
        <Var name="k" /> · 0.05 / 14
      </text>
      {FAMILY_P.map((p, i) => {
        const k = i + 1;
        const ok = k <= pass;
        return (
          <g key={k}>
            <circle cx={sx(k)} cy={sy(Math.log10(p))} r={6} fill={ok ? color('ok') : PALETTE[3]} stroke={color('surface')} strokeWidth={1.5} />
            {BH_LABELS[k] && (
              <text x={sx(k) + 10} y={sy(Math.log10(p))} dy="0.35em" fontSize={15} fill={color('text')}>
                {BH_LABELS[k]}
              </text>
            )}
          </g>
        );
      })}
    </Svg>
  );
}

/**
 * `width` caps the figure on wide screens, about its own size, so its type
 * doesn't grow past the post's body text.
 */
export const FIGURES = {
  line: { component: Line, description: LineDescription, width: 600 },
  pooled: { component: Pooled, description: PooledDescription, width: 600 },
  question: { component: Question, description: QuestionDescription, width: 560 },
  interaction: { component: Interaction, description: InteractionDescription, width: 600 },
  evidence: { component: Evidence, description: EvidenceDescription, width: 600 },
  pipeline: { component: Pipeline, description: PipelineDescription, width: 640 },
  decision: { component: Decision, description: DecisionDescription, width: 600 },
} satisfies Record<string, { component: ComponentType; description: string; width: number }>;

export type FigureName = keyof typeof FIGURES;
