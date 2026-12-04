/**
 * The figures of generalised-covariance-measure, one simulated data set drawn
 * step by step:
 *
 * - graph, graph-u: the ball type Z drives the temperature X and the scrap
 *   rate Y; the question is the dashed arrow from X to Y. graph-u adds an
 *   unobserved U that can link them too.
 * - raw, raw-line: all orders, X against Y, ignoring Z: a round cloud, then
 *   its flat best line.
 * - types: the same orders coloured by ball type.
 * - type-scrap, shift-y: each type's average scrap f(z) as a dashed line, then
 *   arrows moving each line to zero: what step 1 subtracts.
 * - y-moved, y-adjusted (step 1): X against the scrap residual εY = Y − f(Z),
 *   then with its best line.
 * - type-temperature, shift-x: each type's average temperature g(z) as a
 *   dashed line, then arrows moving it to zero: what step 2 subtracts.
 * - both-moved, both-line, both-adjusted (step 2): εX = X − g(Z) against εY,
 *   then its best line, then the quadrants where their product is positive
 *   or negative.
 * - null, null-raw, null-both: the standard normal the test statistic follows
 *   under independence, then the statistic ignoring Z, then given Z.
 * - regression-curve: a continuous Z (start time), where the averages become
 *   a regression curve.
 * - hidden-pattern, hidden-fit, hidden-residuals: a pattern in Z too fine for
 *   the regression, which leaves it in both residuals and fakes a link.
 * One change per figure, so the reader can follow each one.
 * The orders come from src/data/toy-factory.json (scripts/toy-factory/simulate.py).
 *
 * - u-shape, by-type, by-signal: links the test misses, in residuals, each
 *   with a flat best line: a U, a link that flips with the ball type, and one
 *   that flips with another signal (fast or slow line). by-type-flat and
 *   by-signal-flat show the same points in one colour first.
 *
 * The data are simulated and the same on every render; the post says so.
 * Drawn in the style of the site's other figures (palette, short labels); the
 * prose explains them. Static: rendered on the server, no JavaScript.
 * GcmFigure.astro wraps them.
 */
import type { ComponentType, ReactNode } from 'react';
import { color, PALETTE, type BallKind } from '../remotion/shared';
import { ArrowMarker } from './map-parts';
import factory from '../data/toy-factory.json';

/** One colour per ball type, the same as in the site's other ball figures. */
export const BALLS: Record<BallKind, { label: string; fill: string }> = {
  football: { label: 'Football', fill: '#2563eb' },
  volleyball: { label: 'Volleyball', fill: '#c06c9b' },
  basketball: { label: 'Basketball', fill: '#b8860b' },
};
export const KINDS = Object.keys(BALLS) as BallKind[];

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
      <tspan dy="0.3em" fontSize="0.7em" fontStyle="italic">
        {sub}
      </tspan>
    )}
  </>
);

/* The data: simulated orders, the same on every render. */

/** mulberry32: a small seeded generator, so the simulated data never change. */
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

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
const cov = (a: number[], b: number[]) => {
  const ma = mean(a);
  const mb = mean(b);
  return mean(a.map((x, i) => (x - ma) * (b[i] - mb)));
};

interface Order {
  kind: BallKind;
  x: number;
  y: number;
}

/**
 * The orders: scrap and the temperature at M2, both standardised, from
 * scripts/toy-factory/simulate.py. Within a type, scrap rises with
 * temperature; between types it falls, by just enough that the two nearly
 * cancel across all orders.
 */
export const FACTORY = factory as {
  kinds: BallKind[];
  scrap: number[];
  bhCut: number;
  relied: number;
  signals: {
    key: string;
    label: string;
    short: string;
    lever: boolean;
    values: (number | null)[];
    n: number;
    t: number;
    p: number;
    rho: number;
    pTrimmed: number;
    bh: boolean;
    weight: number;
    rank: number;
    priority: 'A' | 'B' | 'C' | 'none';
  }[];
};
export const signalOf = (key: string) => {
  const found = FACTORY.signals.find((sig) => sig.key === key);
  if (!found) throw new Error(`No signal ${key}`);
  return found;
};

export const ORDERS: Order[] = FACTORY.kinds.map((kind, i) => ({ kind, x: signalOf('m2').values[i] as number, y: FACTORY.scrap[i] }));

const typeMean = (kind: BallKind, f: (o: Order) => number) => mean(ORDERS.filter((o) => o.kind === kind).map(f));
export const MEANS = Object.fromEntries(KINDS.map((k) => [k, { x: typeMean(k, (o) => o.x), y: typeMean(k, (o) => o.y) }])) as Record<
  BallKind,
  { x: number; y: number }
>;
const Y_ADJUSTED = ORDERS.map((o) => ({ ...o, y: o.y - MEANS[o.kind].y }));
const BOTH_ADJUSTED = ORDERS.map((o) => ({ ...o, x: o.x - MEANS[o.kind].x, y: o.y - MEANS[o.kind].y }));

/** Least squares through the points: intercept and slope. */
export function fit(points: { x: number; y: number }[]) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const slope = cov(xs, ys) / cov(xs, xs);
  return { slope, at: (x: number) => mean(ys) + slope * (x - mean(xs)) };
}

/** The test statistic: the mean product of the two (centred) residuals over its standard error. */
function statistic(points: { x: number; y: number }[]) {
  const mx = mean(points.map((p) => p.x));
  const my = mean(points.map((p) => p.y));
  const r = points.map((p) => (p.x - mx) * (p.y - my));
  const sd = Math.sqrt(cov(r, r));
  return (Math.sqrt(r.length) * mean(r)) / sd;
}

export const STATS = {
  n: ORDERS.length,
  rawSlope: fit(ORDERS).slope,
  yAdjustedSlope: fit(Y_ADJUSTED).slope,
  bothSlope: fit(BOTH_ADJUSTED).slope,
  tRaw: statistic(ORDERS),
  tY: statistic(Y_ADJUSTED),
  tBoth: statistic(BOTH_ADJUSTED),
};

const fmt = (v: number, digits = 2) => (v < 0 ? `−${Math.abs(v).toFixed(digits)}` : `+${v.toFixed(digits)}`);

/* The charts */

interface Axis {
  min: number;
  max: number;
  ticks: number[];
  label: ReactNode;
}

const BOX = { left: 64, top: 40, right: 420, bottom: 330 };

function scales(x: Axis, y: Axis) {
  return {
    sx: (v: number) => BOX.left + ((v - x.min) / (x.max - x.min)) * (BOX.right - BOX.left),
    sy: (v: number) => BOX.bottom - ((v - y.min) / (y.max - y.min)) * (BOX.bottom - BOX.top),
  };
}

const tick = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

/** Hairline gridlines at the ticks, tick labels, and both axis titles. */
function Axes({ x, y }: { x: Axis; y: Axis }) {
  const { sx, sy } = scales(x, y);
  return (
    <g fontSize={16} fill={color('muted')}>
      {y.ticks.map((t) => (
        <g key={`y${t}`}>
          <line x1={BOX.left} x2={BOX.right} y1={sy(t)} y2={sy(t)} stroke={color(t === 0 ? 'node-border' : 'edge')} strokeWidth={t === 0 ? 1.5 : 1} />
          <text x={BOX.left - 8} y={sy(t)} dy="0.35em" textAnchor="end">
            {tick(t)}
          </text>
        </g>
      ))}
      {x.ticks.map((t) => (
        <g key={`x${t}`}>
          <line x1={sx(t)} x2={sx(t)} y1={BOX.top} y2={BOX.bottom} stroke={color(t === 0 ? 'node-border' : 'edge')} strokeWidth={t === 0 ? 1.5 : 1} />
          <text x={sx(t)} y={BOX.bottom + 22} textAnchor="middle">
            {tick(t)}
          </text>
        </g>
      ))}
      <text x={(BOX.left + BOX.right) / 2} y={BOX.bottom + 50} textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        {x.label}
      </text>
      <text x={4} y={BOX.top - 18} fontSize={17} fontWeight={600} fill={color('text')}>
        {y.label}
      </text>
    </g>
  );
}

const Dot = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <circle cx={x} cy={y} r={4.5} fill={fill} stroke={color('surface')} strokeWidth={1.5} />
);

const TICKS = [-3, -2, -1, 0, 1, 2, 3];
const axis = (label: ReactNode): Axis => ({ min: -3.2, max: 3.2, ticks: TICKS, label });
const X_RAW = axis(<>Temperature <Var name="X" /></>);
const Y_RAW = axis(<>Scrap rate <Var name="Y" /></>);
const X_ADJ = axis(<>Temperature residual <Var name="ε" sub="X" /></>);
const Y_ADJ = axis(<>Scrap residual <Var name="ε" sub="Y" /></>);

/** The ball types' colours, bottom right, beside the plot, clear of the slope labels. */
const Legend = () => (
  <g>
    {KINDS.map((kind, i) => (
      <text key={kind} x={BOX.right + 12} y={BOX.bottom - 10 - (KINDS.length - 1 - i) * 24} dy="0.35em" fontSize={16} fontWeight={700} fill={BALLS[kind].fill}>
        {BALLS[kind].label}
      </text>
    ))}
  </g>
);

/** A dashed line per ball type, at its average: horizontal for scrap, vertical for temperature. */
function TypeAverages({ x, y, along }: { x: Axis; y: Axis; along: 'x' | 'y' }) {
  const { sx, sy } = scales(x, y);
  return (
    <g>
      {KINDS.map((kind) => {
        const m = MEANS[kind];
        const d = along === 'y' ? `M${BOX.left},${sy(m.y)} H${BOX.right}` : `M${sx(m.x)},${BOX.top} V${BOX.bottom}`;
        return <path key={kind} d={d} stroke={BALLS[kind].fill} strokeWidth={2.5} strokeDasharray="8 6" />;
      })}
    </g>
  );
}

/** A best line through the points, drawn across their range, with its slope as a label. */
function BestLine({ points, x, y, dashed }: { points: { x: number; y: number }[]; x: Axis; y: Axis; dashed?: boolean }) {
  const { sx, sy } = scales(x, y);
  const line = fit(points);
  const lo = Math.min(...points.map((p) => p.x));
  const hi = Math.max(...points.map((p) => p.x));
  return (
    <g>
      <path d={`M${sx(lo)},${sy(line.at(lo))} L${sx(hi)},${sy(line.at(hi))}`} stroke={color('text')} strokeWidth={2.5} strokeDasharray={dashed ? '7 5' : undefined} />
      <text x={sx(hi) + 10} y={sy(line.at(hi))} dy="0.35em" fontSize={16} fill={color('text')}>
        Slope {fmt(line.slope)}
      </text>
    </g>
  );
}

const GraphDescription =
  'Three nodes. The ball type Z has arrows to the temperature at M2, X, and to the scrap rate, Y. A dashed arrow with a question mark goes from X to Y: is temperature linked to scrap beyond the ball type?';

const GraphUDescription =
  'Four nodes. The ball type Z has arrows to the temperature at M2, X, and to the scrap rate, Y. A dashed arrow with a question mark goes from X to Y: is temperature linked to scrap beyond the ball type? Below, in grey and dotted, an unobserved U, such as the raw-material batch, has arrows to both X and Y.';

function Graph({ withU = false }: { withU?: boolean }) {
  const arrow = 'gcm-graph-arrow';
  const node = { w: 190, h: 58 };
  const z = { x: 260, y: 40 };
  const x = { x: 110, y: 170 };
  const y = { x: 410, y: 170 };
  const u = { x: 260, y: 270 };
  const height = withU ? 304 : 214;
  const box = (c: { x: number; y: number }, title: ReactNode, sub: string, faded = false, w = node.w) => (
    <g opacity={faded ? 0.55 : 1}>
      <rect x={c.x - w / 2} y={c.y - node.h / 2} width={w} height={node.h} rx={9} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} strokeDasharray={faded ? '4 4' : undefined} />
      <text x={c.x} y={c.y - 9} dy="0.35em" textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        {title}
      </text>
      <text x={c.x} y={c.y + 13} dy="0.35em" textAnchor="middle" fontSize={14} fill={color('muted')}>
        {sub}
      </text>
    </g>
  );
  return (
    <Svg viewBox={`0 0 520 ${height}`} label={withU ? GraphUDescription : GraphDescription}>
      <defs>
        <ArrowMarker id={arrow} />
      </defs>
      <path d={`M${z.x - 40},${z.y + node.h / 2} L${x.x + 20},${x.y - node.h / 2 - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      <path d={`M${z.x + 40},${z.y + node.h / 2} L${y.x - 20},${y.y - node.h / 2 - 3}`} stroke={color('node-border')} strokeWidth={2} markerEnd={`url(#${arrow})`} />
      <path d={`M${x.x + node.w / 2},${x.y} L${y.x - node.w / 2 - 3},${y.y}`} stroke={color('text')} strokeWidth={2} strokeDasharray="6 5" markerEnd={`url(#${arrow})`} />
      {withU && <g opacity={0.55}>
        <path d={`M${u.x - 60},${u.y - node.h / 2} L${x.x + 30},${x.y + node.h / 2 + 3}`} stroke={color('node-border')} strokeWidth={2} strokeDasharray="2 4" markerEnd={`url(#${arrow})`} />
        <path d={`M${u.x + 60},${u.y - node.h / 2} L${y.x - 30},${y.y + node.h / 2 + 3}`} stroke={color('node-border')} strokeWidth={2} strokeDasharray="2 4" markerEnd={`url(#${arrow})`} />
      </g>}
      <text x={z.x} y={x.y - 14} textAnchor="middle" fontSize={18} fontWeight={700} fill={color('text')}>
        ?
      </text>
      {box(z, <>Ball type <Var name="Z" /></>, 'football, volleyball or basketball', false, 250)}
      {box(x, <>Temperature <Var name="X" /></>, 'at machine M2')}
      {box(y, <>Scrap rate <Var name="Y" /></>, 'share of balls thrown away')}
      {withU && box(u, <>Unobserved <Var name="U" /></>, 'e.g. raw-material batch', true)}
    </Svg>
  );
}

const RawDescription = `All ${STATS.n} simulated orders, temperature X at M2 against scrap rate Y, both standardised, in one colour. They form a round cloud.`;
const RawLineDescription = `The same orders in one colour, with the best straight line through them. It is flat, with slope ${fmt(STATS.rawSlope)}.`;

function Raw({ line = false }: { line?: boolean }) {
  const { sx, sy } = scales(X_RAW, Y_RAW);
  return (
    <Svg viewBox="0 0 560 392" label={line ? RawLineDescription : RawDescription}>
      <Axes x={X_RAW} y={Y_RAW} />
      {ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={PALETTE[3]} />
      ))}
      {line && <BestLine points={ORDERS} x={X_RAW} y={Y_RAW} dashed />}
    </Svg>
  );
}

const TypesDescription = `The same orders, coloured by ball type. Footballs sit at high temperature and low scrap, basketballs at low temperature and high scrap, volleyballs in between. Within each colour, the orders rise from left to right.`;

function Types() {
  const { sx, sy } = scales(X_RAW, Y_RAW);
  return (
    <Svg viewBox="0 0 560 392" label={TypesDescription}>
      <Axes x={X_RAW} y={Y_RAW} />
      {ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      <Legend />
    </Svg>
  );
}

const TypeScrapDescription = `The same coloured orders, with a dashed horizontal line in each colour at that type's average scrap rate: lowest for footballs, highest for basketballs.`;

function TypeScrap() {
  const { sx, sy } = scales(X_RAW, Y_RAW);
  return (
    <Svg viewBox="0 0 560 392" label={TypeScrapDescription}>
      <Axes x={X_RAW} y={Y_RAW} />
      <TypeAverages x={X_RAW} y={Y_RAW} along="y" />
      {ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      <Legend />
    </Svg>
  );
}

/** An arrow in a ball type's colour, from one point to another in the plot's pixels. */
function Move({ from, to, fill }: { from: { x: number; y: number }; to: { x: number; y: number }; fill: string }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 4) return null;
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const head = Math.min(10, length / 2);
  const base = { x: to.x - ux * head, y: to.y - uy * head };
  return (
    <g>
      <path d={`M${from.x},${from.y} L${base.x},${base.y}`} stroke={fill} strokeWidth={3} />
      <path d={`M${to.x},${to.y} L${base.x - uy * 6},${base.y + ux * 6} L${base.x + uy * 6},${base.y - ux * 6} Z`} fill={fill} />
    </g>
  );
}

const ShiftYDescription = `The same coloured orders with each type's average scrap rate as a dashed line. An arrow in each colour, at the right edge, runs from that line to zero: every order of the type moves up or down by the same amount. Footballs move up, basketballs down, volleyballs hardly at all.`;

function ShiftY() {
  const { sx, sy } = scales(X_RAW, Y_RAW);
  return (
    <Svg viewBox="0 0 560 392" label={ShiftYDescription}>
      <Axes x={X_RAW} y={Y_RAW} />
      <TypeAverages x={X_RAW} y={Y_RAW} along="y" />
      {ORDERS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      {KINDS.map((kind, i) => (
        <Move key={kind} from={{ x: sx(2.4 + 0.3 * i), y: sy(MEANS[kind].y) }} to={{ x: sx(2.4 + 0.3 * i), y: sy(0) }} fill={BALLS[kind].fill} />
      ))}
      <Legend />
    </Svg>
  );
}

const YMovedDescription = `Step 1: the scrap residual, scrap rate minus its ball type's average, against the raw temperature, coloured by ball type. The three colours now share one height but still sit at different temperatures.`;
const YAdjustedDescription = `The same orders as after step 1, with the best line through all of them. It rises, with slope ${fmt(STATS.yAdjustedSlope)}.`;

function YAdjusted({ line = false }: { line?: boolean }) {
  const { sx, sy } = scales(X_RAW, Y_ADJ);
  return (
    <Svg viewBox="0 0 560 392" label={line ? YAdjustedDescription : YMovedDescription}>
      <Axes x={X_RAW} y={Y_ADJ} />
      {Y_ADJUSTED.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      {line && <BestLine points={Y_ADJUSTED} x={X_RAW} y={Y_ADJ} />}
      <Legend />
    </Svg>
  );
}

const TypeTemperatureDescription = `The temperature against the scrap residual, as after step 1, with a dashed vertical line in each colour at that type's average temperature: highest for footballs, lowest for basketballs.`;

function TypeTemperature() {
  const { sx, sy } = scales(X_RAW, Y_ADJ);
  return (
    <Svg viewBox="0 0 560 392" label={TypeTemperatureDescription}>
      <Axes x={X_RAW} y={Y_ADJ} />
      <TypeAverages x={X_RAW} y={Y_ADJ} along="x" />
      {Y_ADJUSTED.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      <Legend />
    </Svg>
  );
}

const ShiftXDescription = `The same orders with each type's average temperature as a dashed vertical line. An arrow in each colour, at the top, runs from that line to zero: every order of the type moves left or right by the same amount. Footballs move left, basketballs right, volleyballs hardly at all.`;

function ShiftX() {
  const { sx, sy } = scales(X_RAW, Y_ADJ);
  return (
    <Svg viewBox="0 0 560 392" label={ShiftXDescription}>
      <Axes x={X_RAW} y={Y_ADJ} />
      <TypeAverages x={X_RAW} y={Y_ADJ} along="x" />
      {Y_ADJUSTED.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      {KINDS.map((kind, i) => (
        <Move key={kind} from={{ x: sx(MEANS[kind].x), y: sy(3 - 0.3 * i) }} to={{ x: sx(0), y: sy(3 - 0.3 * i) }} fill={BALLS[kind].fill} />
      ))}
      <Legend />
    </Svg>
  );
}

const BothMovedDescription = `Step 2: the temperature residual against the scrap residual, both variables minus their ball type's averages, coloured by ball type. The colours now overlap in one cloud that runs from bottom left to top right.`;
const BothLineDescription = `The same orders as after step 2, with the best line through them. It rises steeply, with slope ${fmt(STATS.bothSlope)}.`;
const BothDescription = `Step 2: the temperature residual against the scrap residual, both variables minus their ball type's averages, coloured by ball type. The colours now overlap in one cloud that rises from left to right, with slope ${fmt(STATS.bothSlope)}. The top right and bottom left quadrants, where the product of the two differences is positive, are shaded green and marked plus; the other two are shaded red and marked minus. Most orders lie in the plus quadrants.`;

function BothAdjusted({ line = false, quadrants = false }: { line?: boolean; quadrants?: boolean }) {
  const { sx, sy } = scales(X_ADJ, Y_ADJ);
  const quad = (x0: number, y0: number, x1: number, y1: number, plus: boolean) => (
    <g>
      <rect x={sx(x0)} y={sy(y1)} width={sx(x1) - sx(x0)} height={sy(y0) - sy(y1)} fill={color(plus ? 'ok' : 'bad')} fillOpacity={0.09} />
      <text x={(sx(x0) + sx(x1)) / 2} y={(sy(y0) + sy(y1)) / 2} dy="0.35em" textAnchor="middle" fontSize={64} fontWeight={300} fill={color(plus ? 'ok' : 'bad')} fillOpacity={0.45}>
        {plus ? '+' : '−'}
      </text>
    </g>
  );
  return (
    <Svg viewBox="0 0 560 392" label={quadrants ? BothDescription : line ? BothLineDescription : BothMovedDescription}>
      {quadrants && (
        <>
          {quad(0, 0, 3.2, 3.2, true)}
          {quad(-3.2, -3.2, 0, 0, true)}
          {quad(-3.2, 0, 0, 3.2, false)}
          {quad(0, -3.2, 3.2, 0, false)}
        </>
      )}
      <Axes x={X_ADJ} y={Y_ADJ} />
      {BOTH_ADJUSTED.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
      ))}
      {line && <BestLine points={BOTH_ADJUSTED} x={X_ADJ} y={Y_ADJ} />}
      <Legend />
    </Svg>
  );
}

const NullDescription = `The standard normal density, which the test statistic T follows if temperature and scrap are independent given the ball type. The tails beyond −1.96 and +1.96 are shaded: together they hold 5%.`;
const NullRawDescription = `The same standard normal density with its shaded 5% tails, and a marker at T = ${STATS.tRaw.toFixed(1)} for the test that ignores the ball type: in the middle of the bell.`;
const NullBothDescription = `The same density and the marker at T = ${STATS.tRaw.toFixed(1)}, and a second marker at T = ${STATS.tBoth.toFixed(1)} for the test given the ball type: far out in the right tail.`;

function Null({ markers = 0 }: { markers?: number }) {
  const box = { left: 30, top: 40, right: 530, bottom: 230 };
  const min = -4;
  const max = Math.max(5, Math.ceil(STATS.tBoth + 1));
  const sx = (v: number) => box.left + ((v - min) / (max - min)) * (box.right - box.left);
  const density = (v: number) => Math.exp((-v * v) / 2) / Math.sqrt(2 * Math.PI);
  const sy = (d: number) => box.bottom - (d / 0.42) * (box.bottom - box.top);
  const curve = (a: number, b: number) =>
    Array.from({ length: 81 }, (_, i) => a + ((b - a) * i) / 80)
      .map((v, i) => `${i ? 'L' : 'M'}${sx(v)},${sy(density(v))}`)
      .join(' ');
  const tail = (a: number, b: number) => `${curve(a, b)} L${sx(b)},${sy(0)} L${sx(a)},${sy(0)} Z`;
  const marker = (t: number, label: ReactNode, emphasis: boolean) => (
    <g>
      <line x1={sx(t)} x2={sx(t)} y1={box.top + 10} y2={box.bottom} stroke={emphasis ? color('ok') : color('text')} strokeWidth={2.5} />
      <text x={sx(t)} y={box.top - 4} textAnchor="middle" fontSize={16} fontWeight={600} fill={emphasis ? color('ok') : color('text')}>
        {label}
      </text>
      <text x={sx(t)} y={box.top + 14} textAnchor="middle" fontSize={15} fill={color('text')} dy="0.35em" dx={emphasis ? -34 : 34}>
        <Var name="T" /> = {t.toFixed(1)}
      </text>
    </g>
  );
  return (
    <Svg viewBox="0 0 560 290" label={[NullDescription, NullRawDescription, NullBothDescription][markers]}>
      <path d={tail(min, -1.96)} fill={color('bad')} fillOpacity={0.25} />
      <path d={tail(1.96, 4)} fill={color('bad')} fillOpacity={0.25} />
      <path d={curve(min, 4)} fill="none" stroke={color('node-border')} strokeWidth={2.5} />
      <line x1={box.left} x2={box.right} y1={box.bottom} y2={box.bottom} stroke={color('node-border')} strokeWidth={1.5} />
      <g fontSize={16} fill={color('muted')}>
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((t) => (
          <text key={t} x={sx(t)} y={box.bottom + 22} textAnchor="middle">
            {tick(t)}
          </text>
        ))}
        <text x={sx(-1.96)} y={sy(density(1.96)) - 10} textAnchor="end">
          2.5%
        </text>
        <text x={sx(1.96)} y={sy(density(1.96)) - 10}>
          2.5%
        </text>
      </g>
      {markers >= 1 && marker(STATS.tRaw, <>Ignoring <Var name="Z" /></>, false)}
      {markers >= 2 && marker(STATS.tBoth, <>Given <Var name="Z" /></>, true)}
      <text x={(box.left + box.right) / 2} y={box.bottom + 50} textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
        Test statistic <tspan fontStyle="italic">T</tspan>
      </text>
    </Svg>
  );
}

/*
 * A continuous Z: the start time of an order, in hours. The averages per type
 * become a regression on it, here a kernel smoother (a moving average with
 * Gaussian weights). Two simulated sets of 90 orders:
 * - SMOOTH: the temperature drifts slowly over the day, and the smoother
 *   follows it.
 * - HIDDEN: temperature and scrap both follow a pattern that flips every few
 *   minutes, finer than the gaps between orders, and are otherwise
 *   independent. The smoother can't follow the pattern, so its residuals
 *   keep it in both variables.
 */
const START = 6;
const END = 22;
const BANDWIDTH = 1;

/** The kernel smoother through (z, v), evaluated at z0. */
function smoother(points: { z: number; v: number }[]) {
  return (z0: number) => {
    let total = 0;
    let weight = 0;
    for (const p of points) {
      const w = Math.exp(-0.5 * ((p.z - z0) / BANDWIDTH) ** 2);
      total += w * p.v;
      weight += w;
    }
    return total / weight;
  };
}

const SMOOTH = (() => {
  const rand = random(31);
  return Array.from({ length: 90 }, () => {
    const z = START + (END - START) * rand();
    return { z, v: 1.3 * Math.sin(((z - START) / (END - START)) * 1.6 * Math.PI) - 0.4 + 0.5 * normal(rand) };
  });
})();

/** Flips sign every few minutes: 0.13 hours, about 8 minutes. */
const pattern = (z: number) => (Math.sin((2 * Math.PI * z) / 0.26) >= 0 ? 1 : -1);
const HIDDEN = (() => {
  const rand = random(41);
  return Array.from({ length: 90 }, () => {
    const z = START + (END - START) * rand();
    return { z, x: 0.9 * pattern(z) + 0.55 * normal(rand), y: 0.9 * pattern(z) + 0.55 * normal(rand) };
  });
})();
const HIDDEN_FIT_X = smoother(HIDDEN.map((o) => ({ z: o.z, v: o.x })));
const HIDDEN_FIT_Y = smoother(HIDDEN.map((o) => ({ z: o.z, v: o.y })));
const HIDDEN_RESIDUALS = HIDDEN.map((o) => ({ x: o.x - HIDDEN_FIT_X(o.z), y: o.y - HIDDEN_FIT_Y(o.z) }));
export const HIDDEN_STATS = { slope: fit(HIDDEN_RESIDUALS).slope, t: statistic(HIDDEN_RESIDUALS) };

const Z_TIME: Axis = { min: START, max: END, ticks: [6, 10, 14, 18, 22], label: <>Start time <Var name="Z" />, hour</> };
const X_TIME: Axis = { min: -3.2, max: 3.2, ticks: TICKS, label: <>Temperature <Var name="X" /></> };

/** A function of the start time as a line across the plot. */
function Curve({ at, steps = 400, stroke, width = 2.5, dashed }: { at: (z: number) => number; steps?: number; stroke: string; width?: number; dashed?: boolean }) {
  const { sx, sy } = scales(Z_TIME, X_TIME);
  const d = Array.from({ length: steps + 1 }, (_, i) => {
    const z = START + ((END - START) * i) / steps;
    return `${i ? 'L' : 'M'}${sx(z).toFixed(1)},${sy(at(z)).toFixed(1)}`;
  }).join(' ');
  return <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dashed ? '8 6' : undefined} />;
}

const RegressionCurveDescription =
  'Ninety simulated orders, temperature against the start time of the order, from 6 to 22 hours. The temperature drifts over the day, up in the morning and down in the evening. A dashed curve, the regression of temperature on start time, follows the drift.';

function RegressionCurve() {
  const { sx, sy } = scales(Z_TIME, X_TIME);
  return (
    <Svg viewBox="0 0 560 392" label={RegressionCurveDescription}>
      <Axes x={Z_TIME} y={X_TIME} />
      {SMOOTH.map((o, i) => (
        <Dot key={i} x={sx(o.z)} y={sy(o.v)} fill={PALETTE[3]} />
      ))}
      <Curve at={smoother(SMOOTH)} stroke={color('text')} dashed />
    </Svg>
  );
}

const HiddenPatternDescription =
  'Ninety simulated orders, temperature against start time. A thin line flips between high and low every few minutes, far more often than orders start; the orders follow it, so they sit in two bands, one high and one low, mixed across the whole day.';

function HiddenPattern({ withFit = false }: { withFit?: boolean }) {
  const { sx, sy } = scales(Z_TIME, X_TIME);
  return (
    <Svg viewBox="0 0 560 392" label={withFit ? HiddenFitDescription : HiddenPatternDescription}>
      <Axes x={Z_TIME} y={X_TIME} />
      <g opacity={0.35}>
        <Curve at={(z) => 0.9 * pattern(z)} steps={3200} stroke={PALETTE[3]} width={1} />
      </g>
      {HIDDEN.map((o, i) => (
        <Dot key={i} x={sx(o.z)} y={sy(o.x)} fill={PALETTE[3]} />
      ))}
      {withFit && <Curve at={HIDDEN_FIT_X} stroke={color('text')} dashed />}
    </Svg>
  );
}

const HiddenFitDescription =
  'The same orders and pattern, with the regression of temperature on start time as a dashed curve. It stays close to zero all day: the pattern flips too often for it to follow.';

const HiddenResidualsDescription = `The residuals of temperature and of scrap from the regressions on start time, against each other. Both keep the pattern, so they rise together: the best line has slope ${fmt(HIDDEN_STATS.slope)} and T = ${HIDDEN_STATS.t.toFixed(1)}, although temperature and scrap are independent given the start time.`;

function HiddenResiduals() {
  const { sx, sy } = scales(X_ADJ, Y_ADJ);
  return (
    <Svg viewBox="0 0 560 392" label={HiddenResidualsDescription}>
      <Axes x={X_ADJ} y={Y_ADJ} />
      {HIDDEN_RESIDUALS.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={PALETTE[3]} />
      ))}
      <BestLine points={HIDDEN_RESIDUALS} x={X_ADJ} y={Y_ADJ} />
    </Svg>
  );
}

/* The caveats: two more simulated sets, each forced to a flat best line. */

/** Takes out the straight-line part, so that the best line is exactly flat. */
function flatten(points: Order[]): Order[] {
  const { slope } = fit(points);
  const my = mean(points.map((p) => p.y));
  const mx = mean(points.map((p) => p.x));
  return points.map((p) => ({ ...p, x: p.x - mx, y: p.y - my - slope * (p.x - mx) }));
}

const U_SHAPE = (() => {
  const rand = random(5);
  return flatten(
    Array.from({ length: 90 }, () => {
      const x = Math.max(-2.1, Math.min(2.1, 0.9 * normal(rand)));
      return { kind: 'volleyball' as BallKind, x, y: 0.6 * (x * x - 0.81) + 0.3 * normal(rand) };
    }),
  );
})();

/** Two groups of 45, one rising and one falling; the kinds only tell the groups apart. */
const opposite = (seed: number) => {
  const rand = random(seed);
  return flatten(
    (['football', 'basketball'] as BallKind[]).flatMap((kind) =>
      Array.from({ length: 45 }, () => {
        const x = 0.9 * normal(rand);
        return { kind, x, y: (kind === 'football' ? 0.8 : -0.8) * x + 0.35 * normal(rand) };
      }),
    ),
  );
};
const OPPOSITE = opposite(11);
const OPPOSITE_SPEED = opposite(23);

/** One caveat: the residuals with their flat best line, and a legend below if the points fall into groups. */
function CaveatPanel({ label, points, colour, legend = [] }: { label: string; points: Order[]; colour: (o: Order) => string; legend?: { text: string; fill: string }[] }) {
  const box = { left: 50, top: 10, right: 290, bottom: 230 };
  const lim = 2.6;
  const sx = (v: number) => box.left + ((v + lim) / (2 * lim)) * (box.right - box.left);
  const sy = (v: number) => box.bottom - ((v + lim) / (2 * lim)) * (box.bottom - box.top);
  return (
    <Svg viewBox={`0 0 320 ${legend.length ? 300 : 270}`} label={label}>
      <rect x={box.left} y={box.top} width={box.right - box.left} height={box.bottom - box.top} fill="none" stroke={color('edge')} />
      <line x1={box.left} x2={box.right} y1={sy(0)} y2={sy(0)} stroke={color('node-border')} strokeWidth={1.5} />
      <line x1={sx(0)} x2={sx(0)} y1={box.top} y2={box.bottom} stroke={color('node-border')} strokeWidth={1.5} />
      {points.map((o, i) => (
        <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={colour(o)} />
      ))}
      <path d={`M${sx(-lim + 0.2)},${sy(0)} H${sx(lim - 0.2)}`} stroke={color('text')} strokeWidth={2.5} strokeDasharray="7 5" />
      <text x={(box.left + box.right) / 2} y={box.bottom + 28} textAnchor="middle" fontSize={16} fill={color('text')}>
        <Var name="ε" sub="X" />
      </text>
      <text x={box.left - 10} y={sy(0)} dy="0.35em" textAnchor="end" fontSize={16} fill={color('text')}>
        <Var name="ε" sub="Y" />
      </text>
      {legend.map((l, i) => (
        <text key={l.text} x={(box.left + box.right) / 2 + (i ? 60 : -60)} y={box.bottom + 62} textAnchor="middle" fontSize={16} fontWeight={700} fill={l.fill}>
          {l.text}
        </text>
      ))}
    </Svg>
  );
}

const UShapeDescription =
  'The temperature residual against the scrap residual, with a flat best line. Orders that run much hotter or much cooler than usual both scrap more, so the points form a U.';
const UShape = () => <CaveatPanel label={UShapeDescription} points={U_SHAPE} colour={() => PALETTE[3]} />;

const ByTypeFlatDescription =
  'The temperature residual against the scrap residual, in one colour, with a flat best line. The points form an X rather than a round cloud.';
const ByTypeFlat = () => <CaveatPanel label={ByTypeFlatDescription} points={OPPOSITE} colour={() => PALETTE[3]} />;

const ByTypeDescription =
  'The temperature residual against the scrap residual, with a flat best line. Footballs rise from left to right, basketballs fall, and the two cancel.';
const ByType = () => (
  <CaveatPanel
    label={ByTypeDescription}
    points={OPPOSITE}
    colour={(o) => BALLS[o.kind].fill}
    legend={(['football', 'basketball'] as BallKind[]).map((k) => ({ text: BALLS[k].label, fill: BALLS[k].fill }))}
  />
);

/** Fast and slow orders: colours that are not ball types. */
const SPEED = { fast: { text: 'Fast', fill: PALETTE[1] }, slow: { text: 'Slow', fill: PALETTE[4] } };
const BySignalFlatDescription =
  'The temperature residual against the scrap residual, in one colour, with a flat best line. The points form an X rather than a round cloud.';
const BySignalFlat = () => <CaveatPanel label={BySignalFlatDescription} points={OPPOSITE_SPEED} colour={() => PALETTE[3]} />;

const BySignalDescription =
  'The temperature residual against the scrap residual, with a flat best line. Orders where the line runs fast rise from left to right, slow ones fall, and the two cancel.';
const BySignal = () => (
  <CaveatPanel
    label={BySignalDescription}
    points={OPPOSITE_SPEED}
    colour={(o) => (o.kind === 'football' ? SPEED.fast.fill : SPEED.slow.fill)}
    legend={[SPEED.fast, SPEED.slow]}
  />
);

/*
 * The same orders, as hypotheses in scrap-conditional-independence: the
 * temperature at M2 is the signal above; the temperature at M3 is a second
 * signal, recorded on fewer orders, whose link to scrap flips with the ball
 * type. Each gets the same three figures there.
 */

/** 1 − Φ(|t|), twice: the two-sided p-value of a standard normal statistic (erfc after Numerical Recipes). */
export function pValue(t: number) {
  const z = Math.abs(t) / Math.SQRT2;
  const u = 1 / (1 + 0.5 * z);
  const poly = -1.26551223 + u * (1.00002368 + u * (0.37409196 + u * (0.09678418 + u * (-0.18628806 + u * (0.27886807 + u * (-1.13520398 + u * (1.48851587 + u * (-0.82215223 + u * 0.17087277))))))));
  return u * Math.exp(-z * z + poly);
}

export const formatP = (p: number) => (p < 0.0001 ? '< 0.0001' : p < 0.001 ? p.toFixed(4) : p < 0.01 ? p.toFixed(3) : p.toFixed(2));

function analyse(values: (number | null)[]) {
  const points = ORDERS.flatMap((o, i) => (values[i] === null ? [] : [{ kind: o.kind, x: values[i] as number, y: o.y }]));
  const avg = (kind: BallKind, f: (p: Order) => number) => mean(points.filter((p) => p.kind === kind).map(f));
  const means = Object.fromEntries(KINDS.map((k) => [k, { x: avg(k, (p) => p.x), y: avg(k, (p) => p.y) }])) as Record<BallKind, { x: number; y: number }>;
  const residuals = points.map((p) => ({ kind: p.kind, x: p.x - means[p.kind].x, y: p.y - means[p.kind].y }));
  const t = statistic(residuals);
  const ex = residuals.map((r) => r.x);
  const ey = residuals.map((r) => r.y);
  // Without the 5% of orders with the largest products.
  const keep = [...residuals].sort((a, b) => Math.abs(a.x * a.y) - Math.abs(b.x * b.y)).slice(0, Math.round(residuals.length * 0.95));
  return {
    n: points.length,
    points,
    means,
    residuals,
    t,
    p: pValue(t),
    rho: cov(ex, ey) / Math.sqrt(cov(ex, ex) * cov(ey, ey)),
    pTrimmed: pValue(statistic(keep)),
  };
}

/** The hypotheses the scrap post draws in full: the computed results, and the points behind them. */
export const HYPOTHESES = {
  m2: { ...signalOf('m2'), name: 'Temperature at M2', ...analyse(signalOf('m2').values) },
  m3: { ...signalOf('m3'), name: 'Temperature at M3', ...analyse(signalOf('m3').values) },
};
export type HypothesisKey = keyof typeof HYPOTHESES;

/** 'Temperature at M2' as it reads mid-sentence. */
const inline = (name: string) => name[0].toLowerCase() + name.slice(1);

/** X against Y for one hypothesis, as recorded: one colour, the best line. */
export function hypothesisRaw(key: HypothesisKey) {
  const h = HYPOTHESES[key];
  const x = axis(<>{h.name} <Var name="X" /></>);
  const description = `${h.n} orders, ${inline(h.name)} against scrap rate, both standardised, in one colour. The best straight line has slope ${fmt(fit(h.points).slope)}.`;
  const Figure = () => {
    const { sx, sy } = scales(x, Y_RAW);
    return (
      <Svg viewBox="0 0 560 392" label={description}>
        <Axes x={x} y={Y_RAW} />
        {h.points.map((o, i) => (
          <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={PALETTE[3]} />
        ))}
        <BestLine points={h.points} x={x} y={Y_RAW} dashed />
      </Svg>
    );
  };
  return { component: Figure, description, width: 560 };
}

/** εX against εY for one hypothesis, coloured by ball type, with the best line. */
export function hypothesisResiduals(key: HypothesisKey) {
  const h = HYPOTHESES[key];
  const description = `The temperature residual against the scrap residual for the ${inline(h.name)}, both minus their ball type's averages, coloured by ball type. The best straight line has slope ${fmt(fit(h.residuals).slope)}; the partial correlation is ${fmt(h.rho)}.`;
  const Figure = () => {
    const { sx, sy } = scales(X_ADJ, Y_ADJ);
    return (
      <Svg viewBox="0 0 560 392" label={description}>
        <Axes x={X_ADJ} y={Y_ADJ} />
        {h.residuals.map((o, i) => (
          <Dot key={i} x={sx(o.x)} y={sy(o.y)} fill={BALLS[o.kind].fill} />
        ))}
        <BestLine points={h.residuals} x={X_ADJ} y={Y_ADJ} />
        <Legend />
      </Svg>
    );
  };
  return { component: Figure, description, width: 560 };
}

/** How Z drives X: the signal per ball type, with each type's average, the ĝ(z) the residuals subtract. */
export function hypothesisByType(key: HypothesisKey) {
  const h = HYPOTHESES[key];
  const describe = (k: BallKind) => `${BALLS[k].label.toLowerCase()}s ${fmt(h.means[k].x)}`;
  const description = `${h.name} per ball type, one column of dots per type, with each type's average as a bar: ${KINDS.map(describe).join(', ')}.`;
  const Figure = () => {
    const y = axis(<>{h.name} <Var name="X" /></>);
    const { sy } = scales(X_RAW, y);
    const column = (k: BallKind) => BOX.left + ((KINDS.indexOf(k) + 0.5) / KINDS.length) * (BOX.right - BOX.left);
    return (
      <Svg viewBox="0 0 560 392" label={description}>
        <g fontSize={16} fill={color('muted')}>
          {y.ticks.map((t) => (
            <g key={t}>
              <line x1={BOX.left} x2={BOX.right} y1={sy(t)} y2={sy(t)} stroke={color(t === 0 ? 'node-border' : 'edge')} strokeWidth={t === 0 ? 1.5 : 1} />
              <text x={BOX.left - 8} y={sy(t)} dy="0.35em" textAnchor="end">
                {tick(t)}
              </text>
            </g>
          ))}
          <text x={4} y={BOX.top - 18} fontSize={17} fontWeight={600} fill={color('text')}>
            {y.label}
          </text>
          <text x={(BOX.left + BOX.right) / 2} y={BOX.bottom + 50} textAnchor="middle" fontSize={17} fontWeight={600} fill={color('text')}>
            Ball type <Var name="Z" />
          </text>
        </g>
        {KINDS.map((k) => (
          <text key={k} x={column(k)} y={BOX.bottom + 22} textAnchor="middle" fontSize={16} fontWeight={700} fill={BALLS[k].fill}>
            {BALLS[k].label}
          </text>
        ))}
        {h.points.map((o, i) => (
          <Dot key={i} x={column(o.kind) + (((i * 37) % 13) - 6) * 4.5} y={sy(o.x)} fill={BALLS[o.kind].fill} />
        ))}
        {KINDS.map((k) => (
          <path key={k} d={`M${column(k) - 46},${sy(h.means[k].x)} H${column(k) + 46}`} stroke={color('text')} strokeWidth={3.5} />
        ))}
      </Svg>
    );
  };
  return { component: Figure, description, width: 560 };
}

/**
 * `width` caps the figure on wide screens, about its own size, so its type
 * doesn't grow past the post's body text.
 */
export const FIGURES = {
  graph: { component: () => <Graph />, description: GraphDescription, width: 560 },
  'graph-u': { component: () => <Graph withU />, description: GraphUDescription, width: 560 },
  raw: { component: () => <Raw />, description: RawDescription, width: 560 },
  'raw-line': { component: () => <Raw line />, description: RawLineDescription, width: 560 },
  types: { component: Types, description: TypesDescription, width: 560 },
  'type-scrap': { component: TypeScrap, description: TypeScrapDescription, width: 560 },
  'shift-y': { component: ShiftY, description: ShiftYDescription, width: 560 },
  'y-moved': { component: () => <YAdjusted />, description: YMovedDescription, width: 560 },
  'y-adjusted': { component: () => <YAdjusted line />, description: YAdjustedDescription, width: 560 },
  'type-temperature': { component: TypeTemperature, description: TypeTemperatureDescription, width: 560 },
  'shift-x': { component: ShiftX, description: ShiftXDescription, width: 560 },
  'both-moved': { component: () => <BothAdjusted />, description: BothMovedDescription, width: 560 },
  'both-line': { component: () => <BothAdjusted line />, description: BothLineDescription, width: 560 },
  'both-adjusted': { component: () => <BothAdjusted line quadrants />, description: BothDescription, width: 560 },
  null: { component: () => <Null />, description: NullDescription, width: 600 },
  'null-raw': { component: () => <Null markers={1} />, description: NullRawDescription, width: 600 },
  'null-both': { component: () => <Null markers={2} />, description: NullBothDescription, width: 600 },
  'regression-curve': { component: RegressionCurve, description: RegressionCurveDescription, width: 560 },
  'hidden-pattern': { component: () => <HiddenPattern />, description: HiddenPatternDescription, width: 560 },
  'hidden-fit': { component: () => <HiddenPattern withFit />, description: HiddenFitDescription, width: 560 },
  'hidden-residuals': { component: HiddenResiduals, description: HiddenResidualsDescription, width: 560 },
  'u-shape': { component: UShape, description: UShapeDescription, width: 340 },
  'by-type-flat': { component: ByTypeFlat, description: ByTypeFlatDescription, width: 340 },
  'by-type': { component: ByType, description: ByTypeDescription, width: 340 },
  'by-signal-flat': { component: BySignalFlat, description: BySignalFlatDescription, width: 340 },
  'by-signal': { component: BySignal, description: BySignalDescription, width: 340 },
} satisfies Record<string, { component: ComponentType; description: string; width: number }>;

export type FigureName = keyof typeof FIGURES;
