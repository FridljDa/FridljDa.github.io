/**
 * Figures that only the slides for The Missing Test Suite use, where a slide
 * needs a visual the post doesn't have:
 *
 * - DarkFactory: a spec goes in, a coding agent and its tests loop inside a
 *   dark box, tested code comes out. In the live deck the loop flows
 *   (.factory-loop, styled in the presentation page).
 * - Conditions: the four conditions that made the loop work, as tiles.
 * - TreeGrows: the intent tree before the first rejections, then one round per
 *   click: a rejected ticket arrives on the right, and its branch grows in
 *   blue. The rounds are fragments (.tree-round), animated in the presentation
 *   page; elsewhere the figure shows the grown tree.
 *
 * Drawn with the post's icons and palette (src/remotion/shared.tsx). Static:
 * rendered on the server, no JavaScript. TestSuiteSlideFigure.astro wraps them.
 */
import type { ReactNode } from 'react';
import { color, edgePath, Agent, Comment, Envelope, Evals, Expert, Experts, Grade, Person, PALETTE, Reply, type Point } from '../remotion/shared';
import { EDGES, inPoint, NODE_H, NODES, outPoint, ROOT, type Id } from '../remotion/ShadowLoop';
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
      <Expert x={88} y={60} scale={0.9} />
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

const CONDITIONS = [
  {
    icon: IterateIcon,
    here: ['Found by iterating', 'The rules came out one rejected draft at a time'],
  },
  {
    icon: BlastIcon,
    here: ['Small blast radius', 'No draft reached a customer unchecked'],
  },
  {
    icon: OnePlaceIcon,
    here: ['One-place fixes', 'Two sentences of plan, one overnight run'],
  },
  {
    icon: VerdictIcon,
    here: ['A daily verdict', 'Experts graded tickets they answered anyway'],
  },
];

/** The four conditions as list items, so a slide with `build` shows one at a time. */
export function Conditions() {
  return (
    <ul className="tiles">
      {CONDITIONS.map(({ icon: Icon, here: [label, detail] }) => {
        return (
          <li key={label}>
            <svg viewBox="0 0 180 120" role="img" aria-hidden="true">
              <Icon />
            </svg>
            <div>
              <strong>{label}</strong>
              <span>{detail}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* TreeGrows: the shadow loop's tree (ShadowLoop.tsx), grown one rejection at a time. */

type Leaf = keyof typeof NODES;

interface Round {
  /** What the customer wrote, in the ticket whose draft was rejected. */
  quote: string;
  node?: Leaf;
  edge: readonly [Id, Leaf];
}

// The same three growths as the post's animation, in the same order.
const ROUNDS: Round[] = [
  { quote: '“I forgot my password”', node: 'reset', edge: ['access', 'reset'] },
  { quote: '“My account is locked”', node: 'locked', edge: ['access', 'locked'] },
  { quote: '“Card blocked, I’m locked out”', edge: ['cards', 'locked'] },
];

const grownNodes = new Set(ROUNDS.flatMap((r) => (r.node ? [r.node] : [])));
const grownEdges = new Set(ROUNDS.map(({ edge }) => edge.join('>')));
const CARD = { x: 780, w: 340, h: 56 };
const cardY = (i: number) => [NODES.reset.y, NODES.locked.y, NODES.cardsOther.y + 20][i];

function TreeNode({ id, grown }: { id: Leaf | 'access' | 'cards' | 'payments' | 'rootOther'; grown?: boolean }) {
  const node = NODES[id];
  const other = node.kind === 'other';
  return (
    <g>
      <rect
        x={node.x}
        y={node.y - NODE_H / 2}
        width={node.w}
        height={NODE_H}
        rx={9}
        fill={other ? color('other-bg') : grown ? color('added-bg') : color('node-bg')}
        stroke={other ? color('other') : grown ? color('added') : color('node-border')}
        strokeWidth={2}
        strokeDasharray={other ? '5 4' : undefined}
      />
      <text x={node.x + node.w / 2} y={node.y} dy="0.35em" textAnchor="middle" fontSize={19} fontWeight={500} fill={color('text')}>
        {node.label}
      </text>
    </g>
  );
}

const TreeEdge = ({ from, to, grown }: { from: Id; to: Leaf | 'access' | 'cards' | 'payments' | 'rootOther'; grown?: boolean }) => (
  <path
    className={grown ? 'tree-edge' : undefined}
    d={edgePath(outPoint(from), inPoint(to))}
    fill="none"
    stroke={grown ? color('added') : color('edge')}
    strokeWidth={grown ? 2.5 : 2}
    pathLength={1}
  />
);

export function TreeGrows() {
  return (
    <Svg viewBox="150 30 980 450" label="The intent tree grows one branch per rejected ticket: Password reset, then Account locked, then Card services as a second parent of Account locked.">
      <defs>
        <marker id="tree-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 Z" fill={color('added')} />
        </marker>
      </defs>

      {/* The tree before the first rejections. */}
      {EDGES.filter(([from, to]) => !grownEdges.has(`${from}>${to}`)).map(([from, to]) => (
        <TreeEdge key={`${from}>${to}`} from={from} to={to} />
      ))}
      <circle cx={ROOT.x} cy={ROOT.y} r={ROOT.r} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} />
      <Envelope x={ROOT.x} y={ROOT.y} />
      {(Object.keys(NODES) as Leaf[])
        .filter((id) => !grownNodes.has(id))
        .map((id) => (
          <TreeNode key={id} id={id} />
        ))}

      {/* One round per click: a rejected ticket arrives, then its branch grows. */}
      {ROUNDS.map(({ quote, node, edge: [from, to] }, i) => {
        const y = cardY(i);
        const target = { x: NODES[to].x + NODES[to].w + 8, y: NODES[to].y + (node ? 0 : 10) };
        return (
          <g key={quote} className="tree-round fragment" data-fragment-index={i}>
            <g className="tree-card">
              <rect x={CARD.x} y={y - CARD.h / 2} width={CARD.w} height={CARD.h} rx={10} fill={color('surface')} stroke={color('bad')} strokeWidth={2} />
              <Grade x={CARD.x + 30} y={y} ok={false} r={14} />
              <text x={CARD.x + 56} y={y} dy="0.35em" fontSize={19} fill={color('text')}>
                {quote}
              </text>
            </g>
            <g className="tree-growth">
              <path d={`M${CARD.x - 6},${y} L${target.x},${target.y}`} stroke={color('added')} strokeWidth={2} strokeDasharray="6 5" markerEnd="url(#tree-arrow)" fill="none" opacity={0.7} />
              <TreeEdge from={from} to={to} grown />
              {node && <TreeNode id={node} grown />}
            </g>
          </g>
        );
      })}
    </Svg>
  );
}

export const FIGURES = {
  'dark-factory': { component: DarkFactory, width: 900 },
  conditions: { component: Conditions, width: 1136 },
  'tree-grows': { component: TreeGrows, width: 980 },
} as const;

export type FigureName = keyof typeof FIGURES;
