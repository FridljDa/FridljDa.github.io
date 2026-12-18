/**
 * Figures that only the slides for The Missing Test Suite use, where a slide
 * needs a visual the post doesn't have:
 *
 * - DarkFactory: a spec goes in, a coding agent and its tests loop inside a
 *   dark box, tested code comes out. In the live deck the loop flows
 *   (.factory-loop, styled in the presentation page).
 * - Conditions: why the project needed a tight loop, and why one could run
 *   here, as two rows of tiles.
 * - Guards: the coding agent and its evals in one dark panel, the factory,
 *   with the two guards against drift under it.
 * - Timeline: under the posts' screenshots, a line from mid-2025 to now, the
 *   end of 2026: the project in its first quarter, a dot per post as its
 *   screenshot comes in, and me at the end. With the slide's closing line
 *   the project slides to now, its workflow turned agent. No words.
 *
 * Drawn with the post's icons and palette (src/remotion/shared.tsx). Static:
 * rendered on the server, no JavaScript. TestSuiteSlideFigure.astro wraps them.
 */
import type { ReactNode } from 'react';
import { color, Agent, Comment, Envelope, Evals, Expert, Experts, Grade, Me, Person, PALETTE, Reply, Store, type Point } from '../remotion/shared';
import { ArrowMarker } from './map-parts';

function Svg({ viewBox, label, children }: { viewBox: string; label: string; children: ReactNode }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} style={{ display: 'block', width: '100%', height: 'auto', fontFamily: 'inherit' }}>
      {children}
    </svg>
  );
}

const Arrow = ({ from, to, marker, stroke = color('node-border') }: { from: Point; to: Point; marker: string; stroke?: string }) => (
  <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={stroke} strokeWidth={2.5} markerEnd={`url(#${marker})`} />
);

const Text = ({ x, y, children, size = 22, weight = 600, fill = color('text') }: Point & { children: ReactNode; size?: number; weight?: number; fill?: string }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight={weight} fill={fill}>
    {children}
  </text>
);

export function DarkFactory() {
  return (
    <Svg viewBox="0 0 900 330" label="A spec goes into a dark box, in which a coding agent and its tests loop; tested code comes out. Nobody reads the code.">
      <defs>
        <ArrowMarker id="factory-arrow" />
        <marker id="factory-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={color('ok')} />
        </marker>
      </defs>

      {/* In: the spec. */}
      <Reply x={90} y={150} scale={2.4} stroke={color('added')} />
      <Text x={90} y={238}>Spec</Text>
      <Arrow from={{ x: 140, y: 150 }} to={{ x: 238, y: 150 }} marker="factory-arrow" />

      {/* The factory, lights out: the agent and its tests in a loop. */}
      <rect x={250} y={40} width={400} height={220} rx={22} fill="#1f2937" />
      <Agent x={360} y={150} scale={1.7} typing={1} />
      <Evals x={540} y={150} scale={1.7} />
      <path className="factory-loop" d="M392,112 Q450,70 508,112" fill="none" stroke={color('ok')} strokeWidth={3} markerEnd="url(#factory-loop)" />
      <path className="factory-loop" d="M508,188 Q450,230 392,188" fill="none" stroke={color('ok')} strokeWidth={3} markerEnd="url(#factory-loop)" />
      <Text x={450} y={300} size={20} weight={500} fill={color('muted')}>
        Nobody reads the code
      </Text>

      {/* Out: tested code. */}
      <Arrow from={{ x: 662, y: 150 }} to={{ x: 760, y: 150 }} marker="factory-arrow" />
      <Grade x={810} y={150} ok r={30} />
      <Text x={810} y={238}>Tested code</Text>
    </Svg>
  );
}

/* The tiles' icons, each in a 180×120 box. */

function IterateIcon() {
  return (
    <>
      <defs>
        <marker id="iterate-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={color('node-border')} />
        </marker>
      </defs>
      <Comment x={90} y={22} scale={0.8} />
      <Agent x={140} y={90} scale={0.75} />
      <Grade x={40} y={90} ok r={14} />
      <path d="M116,26 Q142,40 145,62" fill="none" stroke={color('node-border')} strokeWidth={2.2} markerEnd="url(#iterate-arrow)" />
      <path d="M115,100 Q90,114 60,100" fill="none" stroke={color('node-border')} strokeWidth={2.2} markerEnd="url(#iterate-arrow)" />
      <path d="M33,72 Q40,40 64,26" fill="none" stroke={color('node-border')} strokeWidth={2.2} markerEnd="url(#iterate-arrow)" />
    </>
  );
}

function BlastIcon() {
  return (
    <>
      <defs>
        <marker id="blast-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={color('node-border')} />
        </marker>
      </defs>
      <circle cx={58} cy={60} r={48} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} strokeDasharray="6 5" />
      <Reply x={36} y={60} scale={1.2} stroke={color('added')} />
      <Expert x={88} y={60} scale={0.9} headset />
      <Arrow from={{ x: 112, y: 60 }} to={{ x: 140, y: 60 }} marker="blast-arrow" />
      <Person x={160} y={60} scale={0.9} fill={PALETTE[0]} />
    </>
  );
}

function OnePlaceIcon() {
  const parents = [36, 88];
  const leaves = [
    { x: 150, y: 16, parent: 0 },
    { x: 150, y: 46, parent: 0, added: true },
    { x: 150, y: 76, parent: 1 },
    { x: 150, y: 104, parent: 1 },
  ];
  return (
    <>
      {parents.map((y) => (
        <path key={y} d={`M30,60 C55,60 55,${y} 80,${y}`} fill="none" stroke={color('edge')} strokeWidth={2.2} />
      ))}
      {leaves.map((leaf) => (
        <path
          key={leaf.y}
          d={`M100,${parents[leaf.parent]} C118,${parents[leaf.parent]} 118,${leaf.y} 132,${leaf.y}`}
          fill="none"
          stroke={leaf.added ? color('added') : color('edge')}
          strokeWidth={leaf.added ? 3 : 2.2}
        />
      ))}
      <Envelope x={18} y={60} scale={0.8} />
      {parents.map((y) => (
        <rect key={y} x={80} y={y - 9} width={22} height={18} rx={4} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} />
      ))}
      {leaves.map((leaf) => (
        <rect
          key={leaf.y}
          x={leaf.x - 18}
          y={leaf.y - 9}
          width={36}
          height={18}
          rx={4}
          fill={leaf.added ? color('added-bg') : color('node-bg')}
          stroke={leaf.added ? color('added') : color('node-border')}
          strokeWidth={leaf.added ? 2.5 : 2}
        />
      ))}
    </>
  );
}

function VerdictIcon() {
  return (
    <>
      <Experts x={62} y={64} scale={1.35} />
      <Grade x={140} y={38} ok r={15} />
      <Grade x={140} y={86} ok={false} r={15} />
    </>
  );
}

/*
 * The next slide's two reasons to start with an agent, drawn as tiles too:
 * a message that goes down one branch, and comments kept in a memory.
 */

function OneBranchIcon() {
  return (
    <>
      <path d="M34,60 H66" stroke={color('added')} strokeWidth={3} />
      <path d="M74,60 C100,60 100,30 132,30" fill="none" stroke={color('added')} strokeWidth={3} />
      <path d="M74,60 C100,60 100,90 132,90" fill="none" stroke={color('edge')} strokeWidth={2.5} strokeDasharray="6 5" />
      <Envelope x={18} y={60} scale={0.8} />
      <circle cx={70} cy={60} r={6} fill={color('node-border')} />
      <rect x={132} y={21} width={40} height={18} rx={4} fill={color('added-bg')} stroke={color('added')} strokeWidth={2.5} />
      <rect x={132} y={81} width={40} height={18} rx={4} fill={color('node-bg')} stroke={color('edge')} strokeWidth={2} strokeDasharray="6 5" />
    </>
  );
}

function MemoryIcon() {
  return (
    <>
      <path d="M50,60 H66" stroke={color('node-border')} strokeWidth={2.5} />
      <path d="M114,60 H130" stroke={color('node-border')} strokeWidth={2.5} />
      <Expert x={28} y={60} scale={1.1} headset />
      <Store x={90} y={62} scale={0.7} />
      <SupportAgentIcon x={154} y={60} />
    </>
  );
}

/** The support agent as the system map draws it: a box with two eyes. */
const SupportAgentIcon = ({ x, y }: Point) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={-16} width={40} height={32} rx={6} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2.5} />
    <circle cx={-8} cy={0} r={3.5} fill={color('node-border')} />
    <circle cx={8} cy={0} r={3.5} fill={color('node-border')} />
  </g>
);

/* The guards against drift: a growing pile of eval cases, and me still reading the agent's work. */

function GrowingEvalsIcon() {
  return (
    <>
      <Evals x={58} y={70} scale={1.25} />
      <Evals x={84} y={62} scale={1.25} />
      <Evals x={110} y={54} scale={1.25} />
      <circle cx={150} cy={30} r={14} fill={color('ok')} />
      <path d="M150,22 v16 M142,30 h16" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
    </>
  );
}

function StillThereIcon() {
  return (
    <>
      <Me x={40} y={66} scale={1.35} />
      <path d="M68,66 H112" stroke={color('node-border')} strokeWidth={2.5} />
      <path d="M106,60 L114,66 L106,72" fill="none" stroke={color('node-border')} strokeWidth={2.5} strokeLinejoin="round" />
      <Comment x={90} y={36} scale={0.7} stroke={color('added')} />
      <Agent x={146} y={66} scale={1} />
    </>
  );
}

/**
 * The factory, after the map: the coding agent and its evals and CI in one
 * dark panel, flying in from where the map drew them (data-flip-from), with
 * the two guards against drift under it, one tile per click.
 */
export function Guards() {
  // Each flies in from its node on the map; about its own centre.
  const flip = { transformBox: 'fill-box', transformOrigin: 'center' } as const;
  return (
    <div className="guards">
      <svg viewBox="0 0 1136 240" role="img" aria-label="The coding agent and its evals and CI in a loop, inside one dark box: the factory." style={{ display: 'block', width: '100%', height: 'auto', flex: 'none' }}>
        <defs>
          <marker id="guards-loop" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" fill={color('ok')} />
          </marker>
        </defs>
        {/* The panel grows out of the map's loop between the two. */}
        <g data-flip-from="map-checks" style={flip}>
          <rect x={368} y={10} width={400} height={220} rx={22} fill="#1f2937" />
          <path className="factory-loop" d="M510,82 Q568,40 626,82" fill="none" stroke={color('ok')} strokeWidth={3} markerEnd="url(#guards-loop)" />
          <path className="factory-loop" d="M626,158 Q568,200 510,158" fill="none" stroke={color('ok')} strokeWidth={3} markerEnd="url(#guards-loop)" />
        </g>
        <g data-flip-from="map-coder" style={flip}>
          <Agent x={478} y={120} scale={1.7} typing={1} />
        </g>
        <g data-flip-from="map-tests" style={flip}>
          <Evals x={658} y={120} scale={1.7} />
        </g>
      </svg>
      <ul className="tiles n2">
        <Tile name="growing-evals" className="fragment" />
        <Tile name="still-there" className="fragment" />
      </ul>
    </div>
  );
}

/** Every tile, by name: its icon, label and one line under it. */
export const TILES = {
  judge: { icon: IterateIcon, label: 'Easier to judge than to write down', detail: 'Experts could tell a draft was wrong; nobody could list every case up front' },
  blast: { icon: BlastIcon, label: 'Small blast radius', detail: 'No draft reached a customer unchecked' },
  local: { icon: OnePlaceIcon, label: 'Small, local fixes', detail: 'Each rejection meant one new branch; a two-sentence plan was enough for the coding agent' },
  verdict: { icon: VerdictIcon, label: 'A daily verdict', detail: 'Experts graded tickets they answered anyway' },
  'one-branch': { icon: OneBranchIcon, label: 'A tree takes one branch', detail: 'Customers often asked two things at once, or something no intent quite covered' },
  memory: { icon: MemoryIcon, label: 'Memory, not code', detail: 'The experts’ comments go into a memory the support agent reads, not into code' },
  'growing-evals': { icon: GrowingEvalsIcon, label: 'The eval set keeps growing', detail: 'Every rejected ticket leaves an eval case behind, so old fixes stay fixed' },
  'still-there': { icon: StillThereIcon, label: 'I stay in the loop', detail: 'I still look in on the results and readjust where they drift' },
} as const;

export type TileName = keyof typeof TILES;

/**
 * One tile. `then` gives it a second line that takes over from the first at
 * a <Step> click, for a point that means something new on this slide.
 */
export function Tile({
  name,
  className,
  then,
  ...data
}: { name: TileName; className?: string; then?: { detail: string; at: number } } & Record<`data-${string}`, string | number | undefined>) {
  const { icon: Icon, label, detail } = TILES[name];
  return (
    <li className={className} {...data}>
      <svg viewBox="0 0 180 120" role="img" aria-hidden="true">
        <Icon />
      </svg>
      <div>
        <strong>{label}</strong>
        {then ? (
          <span className="tile-then">
            <span className="fade is-on" data-on={`0-${then.at - 1}`}>
              {detail}
            </span>
            <span className="fade" data-on={`${then.at}-`}>
              {then.detail}
            </span>
          </span>
        ) : (
          <span>{detail}</span>
        )}
      </div>
    </li>
  );
}

/**
 * Two groups: what the problem was like, which called for a tight loop, and
 * what this project had, which let the loop run safely and fast.
 */
const CONDITIONS: { heading: string; tiles: TileName[] }[] = [
  { heading: 'Why it needed a loop', tiles: ['judge'] },
  { heading: 'Why it could run here', tiles: ['blast', 'local', 'verdict'] },
];

/**
 * The two groups, one tile per click: each tile is a fragment with its own
 * index (the slide's `build` would make it one anyway), and a group's heading
 * comes in with its first tile. The next slide (TestSuiteWhyAgent.astro)
 * keeps the second row's grid, so the tiles that also argue for an agent
 * stay where they are.
 */
export function Conditions() {
  let index = 0;
  return (
    <div className="tile-groups">
      {CONDITIONS.map(({ heading, tiles }) => (
        <div key={heading} className="tile-group">
          <h3 className="fragment" data-fragment-index={index}>
            {heading}
          </h3>
          <ul className={`tiles n${tiles.length}`}>
            {tiles.map((name) => (
              <Tile key={name} name={name} className="fragment" data-fragment-index={index++} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Months from May 2025 to the end of December 2026, across the slide. */
const TIMELINE = { width: 1136, start: 2025 * 12 + 4, months: 20, axis: 1080 };
const monthX = (year: number, month: number) => ((year * 12 + month - 1 - TIMELINE.start) / TIMELINE.months) * TIMELINE.axis;

/** When each post in the collage came out, in its order there (mid-month). */
const POSTS: [number, number][] = [
  [2025, 6.5],
  [2026, 10.5],
  [2026, 12.5],
];

const TreeGlyph = ({ x, y }: Point) => {
  const leaves = [-8, -3, 3, 8];
  const nodes = [{ x: -18, y: 0 }, { x: 0, y: -5.5 }, { x: 0, y: 5.5 }, ...leaves.map((ly) => ({ x: 18, y: ly }))];
  return (
    <g transform={`translate(${x} ${y})`} stroke={color('added')} strokeWidth={1.6}>
      <rect x={-26} y={-12} width={52} height={24} rx={5} fill={color('node-bg')} />
      {[-5.5, 5.5].map((ny) => (
        <line key={ny} x1={-18} y1={0} x2={0} y2={ny} />
      ))}
      {leaves.map((ly, i) => (
        <line key={ly} x1={0} y1={i < 2 ? -5.5 : 5.5} x2={18} y2={ly} />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={i === 0 ? 2.8 : 2.2} fill={i === 0 ? color('added') : color('surface')} />
      ))}
    </g>
  );
};

/** An agent, as on the next slides' tiles: a box with two eyes, in the band's blue. */
const AgentGlyph = ({ x, y }: Point) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-17} y={-11} width={34} height={22} rx={5} fill={color('node-bg')} stroke={color('added')} strokeWidth={1.8} />
    <circle cx={-6} cy={0} r={2.8} fill={color('added')} />
    <circle cx={6} cy={0} r={2.8} fill={color('added')} />
  </g>
);

/**
 * The timeline under the collage on the slide that opens the case for an
 * agent. Its dots are fragments with the same indices as the collage's
 * screenshots, so each comes in with its post.
 */
export function Timeline() {
  const y = 30;
  return (
    <svg
      className="timeline"
      viewBox={`0 0 ${TIMELINE.width} 44`}
      role="img"
      aria-label="A timeline from mid-2025 to the end of 2026: the project ran in the first quarter of 2026; the posts came out before and after it, up to now."
      style={{ display: 'block', width: '100%', height: 'auto', flex: 'none', overflow: 'visible' }}
    >
      {/* The project: January to March 2026, the workflow we built. On the
          last click it slides to now and holds an agent instead (the
          .tl-project rules in the presentation page). */}
      <g className="tl-project" style={{ ['--tl-shift' as string]: `${TIMELINE.axis - monthX(2026, 4)}px` }}>
        <rect x={monthX(2026, 1)} y={y - 13} width={monthX(2026, 4) - monthX(2026, 1)} height={26} rx={6} fill={color('added-bg')} stroke={color('added')} strokeWidth={2.5} />
      </g>
      <line x1={0} y1={y} x2={TIMELINE.axis} y2={y} stroke={color('node-border')} strokeWidth={2.5} />
      {Array.from({ length: TIMELINE.months + 1 }, (_, i) => {
        const newYear = (TIMELINE.start + i) % 12 === 0;
        return <line key={i} x1={(i / TIMELINE.months) * TIMELINE.axis} x2={(i / TIMELINE.months) * TIMELINE.axis} y1={y - (newYear ? 10 : 4)} y2={y + (newYear ? 10 : 4)} stroke={color('node-border')} strokeWidth={newYear ? 2.5 : 1.5} />;
      })}
      {/* Its symbol, over the axis: the workflow's tree, then an agent. */}
      <g className="tl-project" style={{ ['--tl-shift' as string]: `${TIMELINE.axis - monthX(2026, 4)}px` }}>
        <g className="tl-workflow">
          <TreeGlyph x={(monthX(2026, 1) + monthX(2026, 4)) / 2} y={y} />
        </g>
        <g className="tl-agent">
          <AgentGlyph x={(monthX(2026, 1) + monthX(2026, 4)) / 2} y={y} />
        </g>
      </g>
      {POSTS.map(([year, month], i) => (
        <g key={i} className="fragment" data-fragment-index={i}>
          <circle cx={monthX(year, month)} cy={y} r={8} fill={color('text')} stroke={color('surface')} strokeWidth={2.5} />
        </g>
      ))}
      {/* What moves the project to now: no click of its own, it comes with
          the slide's closing line (index 3 in the deck). */}
      <g className="fragment tl-now" data-fragment-index={POSTS.length} />
      {/* Now. */}
      <Me x={TIMELINE.axis + 30} y={y - 4} scale={0.95} />
    </svg>
  );
}

export const FIGURES = {
  'dark-factory': { component: DarkFactory, width: 900 },
  conditions: { component: Conditions, width: 1136 },
  guards: { component: Guards, width: 1136 },
} as const;

export type FigureName = keyof typeof FIGURES;
