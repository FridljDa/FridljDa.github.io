/**
 * The steps of generalised-covariance-measure in one go, on its 90 orders:
 *
 * 1. All orders, temperature X against scrap Y, in one colour.
 * 2. Coloured by ball type.
 * 3. Each type's average scrap f(z) appears as a dashed line, and the type's
 *    orders move with it to zero: Y becomes εY.
 * 4. Each type's average temperature g(z) appears as a dashed line, and the
 *    orders move with it to zero: X becomes εX.
 *
 * The best line through all orders is refitted on every frame, so its slope
 * goes from flat to steep as the orders move. The orders, averages and fit
 * are those of the static figures (GcmFigures.tsx), so the animation ends on
 * the post's last step figure.
 *
 * Two layouts: `wide` with the list of steps beside the plot, `tall` with it
 * below. Everything is a function of the frame; the last frame is the resting
 * state.
 */
import type { ReactNode } from 'react';
import { useCurrentFrame, AbsoluteFill, interpolateColors } from 'remotion';
import { color, PALETTE, progress } from './shared';
import { ORDERS, MEANS, BALLS, KINDS, fit } from '../components/GcmFigures';

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Layout {
  width: number;
  height: number;
  plot: Box;
  /** Where the list of steps starts, and the gap between its lines. */
  steps: { x: number; y: number; gap: number };
  legend: { x: number; y: number; gap: number; across: boolean };
  font: number;
}

export const GCM_SHIFT_LAYOUTS = {
  wide: {
    width: 960,
    height: 540,
    plot: { left: 110, top: 50, right: 540, bottom: 450 },
    steps: { x: 640, y: 120, gap: 52 },
    legend: { x: 640, y: 400, gap: 32, across: false },
    font: 22,
  },
  tall: {
    width: 540,
    height: 900,
    plot: { left: 96, top: 60, right: 500, bottom: 464 },
    steps: { x: 40, y: 600, gap: 56 },
    legend: { x: 40, y: 800, gap: 160, across: true },
    font: 24,
  },
} satisfies Record<string, Layout>;

export type GcmShiftLayout = keyof typeof GCM_SHIFT_LAYOUTS;

// Beats, in frames. Each step holds long enough to be read before the next.
const COLOUR = [40, 64];
const SCRAP_LINES = [100, 118];
const SHIFT_Y = [130, 175];
const SCRAP_LINES_OUT = [190, 202];
const TEMPERATURE_LINES = [212, 230];
const SHIFT_X = [242, 287];
const TEMPERATURE_LINES_OUT = [302, 314];
export const GCM_SHIFT_FRAMES = 390;

const RANGE = 3.2;
const TICKS = [-3, -2, -1, 0, 1, 2, 3];
const tick = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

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

const fmt = (v: number) => (v < 0 ? `−${Math.abs(v).toFixed(2)}` : `+${v.toFixed(2)}`);

export const GcmShift = ({ layout = 'wide' }: { layout?: GcmShiftLayout }) => {
  const L: Layout = GCM_SHIFT_LAYOUTS[layout];
  const { plot: B, font } = L;
  const frame = useCurrentFrame();
  const sx = (v: number) => B.left + ((v + RANGE) / (2 * RANGE)) * (B.right - B.left);
  const sy = (v: number) => B.bottom - ((v + RANGE) / (2 * RANGE)) * (B.bottom - B.top);

  const coloured = progress(frame, COLOUR[0], COLOUR[1]);
  const shiftY = progress(frame, SHIFT_Y[0], SHIFT_Y[1]);
  const shiftX = progress(frame, SHIFT_X[0], SHIFT_X[1]);
  const scrapLines = progress(frame, SCRAP_LINES[0], SCRAP_LINES[1]) * (1 - progress(frame, SCRAP_LINES_OUT[0], SCRAP_LINES_OUT[1]));
  const temperatureLines =
    progress(frame, TEMPERATURE_LINES[0], TEMPERATURE_LINES[1]) * (1 - progress(frame, TEMPERATURE_LINES_OUT[0], TEMPERATURE_LINES_OUT[1]));

  const points = ORDERS.map((o) => ({
    kind: o.kind,
    x: o.x - shiftX * MEANS[o.kind].x,
    y: o.y - shiftY * MEANS[o.kind].y,
  }));
  const line = fit(points);
  const lo = Math.min(...points.map((p) => p.x));
  const hi = Math.max(...points.map((p) => p.x));

  // Which step is on: 0 before colouring is done, then one per change.
  const step = frame < COLOUR[1] ? 0 : frame < SCRAP_LINES[0] ? 1 : frame < TEMPERATURE_LINES[0] ? 2 : 3;
  const steps: ReactNode[] = [
    <>All orders</>,
    <>Colour by ball type</>,
    <>
      <Var name="Y" /> − <tspan fontStyle="italic">f̂</tspan>(<Var name="Z" />) = <Var name="ε" sub="Y" />
    </>,
    <>
      <Var name="X" /> − <tspan fontStyle="italic">ĝ</tspan>(<Var name="Z" />) = <Var name="ε" sub="X" />
    </>,
  ];

  // The axis titles switch to the residual once its move is half done.
  const xTitle = shiftX < 0.5 ? <>Temperature <Var name="X" /></> : <>Temperature residual <Var name="ε" sub="X" /></>;
  const yTitle = shiftY < 0.5 ? <>Scrap rate <Var name="Y" /></> : <>Scrap residual <Var name="ε" sub="Y" /></>;

  return (
    <AbsoluteFill style={{ background: color('surface') }}>
      <svg viewBox={`0 0 ${L.width} ${L.height}`} width="100%" height="100%" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {/* Gridlines and ticks */}
        <g fontSize={font - 4} fill={color('muted')}>
          {TICKS.map((t) => (
            <g key={t}>
              <line x1={B.left} x2={B.right} y1={sy(t)} y2={sy(t)} stroke={color(t === 0 ? 'node-border' : 'edge')} strokeWidth={t === 0 ? 1.5 : 1} />
              <line x1={sx(t)} x2={sx(t)} y1={B.top} y2={B.bottom} stroke={color(t === 0 ? 'node-border' : 'edge')} strokeWidth={t === 0 ? 1.5 : 1} />
              <text x={B.left - 10} y={sy(t)} dy="0.35em" textAnchor="end">
                {tick(t)}
              </text>
              <text x={sx(t)} y={B.bottom + 26} textAnchor="middle">
                {tick(t)}
              </text>
            </g>
          ))}
        </g>
        <text x={(B.left + B.right) / 2} y={B.bottom + 62} textAnchor="middle" fontSize={font} fontWeight={600} fill={color('text')}>
          {xTitle}
        </text>
        <text x={B.left - 60} y={B.top - 20} fontSize={font} fontWeight={600} fill={color('text')}>
          {yTitle}
        </text>

        {/* Each type's average, moving to zero with its orders */}
        {KINDS.map((kind) => {
          const m = MEANS[kind];
          const y = sy(m.y * (1 - shiftY));
          const x = sx(m.x * (1 - shiftX));
          return (
            <g key={kind} stroke={BALLS[kind].fill} strokeWidth={3} strokeDasharray="10 7">
              {scrapLines > 0 && <path d={`M${B.left},${y} H${B.right}`} opacity={scrapLines} />}
              {temperatureLines > 0 && <path d={`M${x},${B.top} V${B.bottom}`} opacity={temperatureLines} />}
            </g>
          );
        })}

        {points.map((p, i) => (
          <circle
            key={i}
            cx={sx(p.x)}
            cy={sy(p.y)}
            r={6}
            fill={interpolateColors(coloured, [0, 1], [PALETTE[3], BALLS[p.kind].fill])}
            stroke={color('surface')}
            strokeWidth={1.5}
          />
        ))}

        {/* The best line through all orders, refitted as they move */}
        <path
          d={`M${sx(lo)},${sy(line.at(lo))} L${sx(hi)},${sy(line.at(hi))}`}
          stroke={color('text')}
          strokeWidth={3}
          strokeDasharray={shiftY + shiftX > 0 ? undefined : '9 6'}
        />
        <text
          x={layout === 'wide' ? sx(hi) + 12 : B.right}
          y={layout === 'wide' ? sy(line.at(hi)) : B.top - 20}
          dy={layout === 'wide' ? '0.35em' : undefined}
          textAnchor={layout === 'wide' ? 'start' : 'end'}
          fontSize={font - 2}
          fill={color('text')}
        >
          Slope {fmt(line.slope)}
        </text>

        {/* The steps, the current one highlighted */}
        {steps.map((label, i) => {
          const y = L.steps.y + i * L.steps.gap;
          const on = i === step;
          const done = i < step;
          return (
            <g key={i} opacity={on || done ? 1 : 0.4}>
              <circle cx={L.steps.x + 16} cy={y} r={16} fill={on ? color('text') : 'none'} stroke={color('text')} strokeWidth={2} />
              <text x={L.steps.x + 16} y={y} dy="0.35em" textAnchor="middle" fontSize={font - 4} fontWeight={700} fill={on ? color('surface') : color('text')}>
                {i + 1}
              </text>
              <text x={L.steps.x + 46} y={y} dy="0.35em" fontSize={font} fontWeight={on ? 700 : 400} fill={color('text')}>
                {label}
              </text>
            </g>
          );
        })}

        {/* The ball types' colours, once the orders have them */}
        <g opacity={coloured}>
          {KINDS.map((kind, i) => (
            <text
              key={kind}
              x={L.legend.x + (L.legend.across ? i * L.legend.gap : 0)}
              y={L.legend.y + (L.legend.across ? 0 : i * L.legend.gap)}
              dy="0.35em"
              fontSize={font - 2}
              fontWeight={700}
              fill={BALLS[kind].fill}
            >
              {BALLS[kind].label}
            </text>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
