/**
 * The stage the slides for The Missing Test Suite follow one ticket on: the
 * support agent's intent tree on the left, the review screen on the right
 * (drawn like scripts/mockups/sme-review-screen.html), and under the tree
 * whoever acts in the current step, with one line on what happens.
 *
 * Each click is a step: the stage's parts carry `data-on="first-last"` (an
 * open range without a last), and the presentation page sets `is-on` on the
 * parts of the current step, counting the slide's <Step> clicks. A moving
 * spotlight: parts with `data-lit` are dimmed outside their steps, so each
 * step lights only what it is about. Parts fade,
 * move and draw between steps with CSS (test-suite-stage.css). Rendered on
 * the server at step 0; the print view shows the last step.
 *
 * - `loop`: Alex's message, zoomed in, moves into the review screen with the
 *   support agent's draft; the expert's grade and comment, and my comment
 *   arrive; then the tree shows, only now that it matters, and the coding
 *   agent grows Account locked in it. Seven steps, so six <Step> clicks.
 * - `rounds`: the same tree, Account locked already grown; two more rejected
 *   tickets grow Password reset and a second parent for Account locked; then
 *   a message with two requests goes down one branch, half of it unanswered.
 *   Four steps, so three <Step> clicks.
 *
 * The example is the posts' invented one (Northstar Bank, Alex Carter).
 */
import type { ReactNode } from 'react';
import { color, edgePath, Agent, Comment, Envelope, Expert, Grade, Me, Person, PALETTE, Reply } from '../remotion/shared';
import { EDGES, inPoint, NODE_H, NODES, outPoint, ROOT, type Id } from '../remotion/ShadowLoop';

type Node = keyof typeof NODES;

/** The steps a part shows in, first to last; without a last, to the end. */
type Range = readonly [number, number?];

const isOn = ([first, last = Infinity]: Range, step: number) => step >= first && step <= last;

const spec = (ranges: Range[]) => ranges.map(([first, last]) => `${first}-${last ?? ''}`).join(',');

/**
 * A part's attributes: the steps it shows in, and, with `lit`, the steps it
 * is in the spotlight; outside them it is dimmed, as the maps dim what a
 * section is not about. Classes as at step 0.
 */
const part = (range: Range, className: string, lit?: Range[]) => ({
  'data-on': spec([range]),
  ...(lit && { 'data-lit': spec(lit) }),
  className: [className, isOn(range, 0) && 'is-on', lit?.some((r) => isOn(r, 0)) && 'is-lit'].filter(Boolean).join(' '),
});

// The tree is drawn in ShadowLoop.tsx's units; SCALE pixels each, its top
// TREE_TOP pixels down the stage, so it sits in the same place on every slide.
const STAGE = { width: 1136, height: 632 };
const SCALE = 0.85;
const TREE_TOP = 80;
const VIEW = { x: 150, y: 30 - TREE_TOP / SCALE, width: STAGE.width / SCALE, height: STAGE.height / SCALE };

const ALEX = PALETTE[0];

function TreeNode({ id, tone = 'plain' }: { id: Node; tone?: 'plain' | 'grown' }) {
  const node = NODES[id];
  const other = node.kind === 'other';
  const grown = tone === 'grown';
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

const edgeD = (from: Id, to: Node) => edgePath(outPoint(from), inPoint(to));

/** A branch the tree grows: its edge draws, then its node fades in. */
function Growth({ range, edge: [from, to], node }: { range: Range; edge: readonly [Id, Node]; node?: Node }) {
  return (
    <g {...part(range, 'grow')}>
      <path className="draw" d={edgeD(from, to)} fill="none" stroke={color('added')} strokeWidth={2.5} pathLength={1} />
      {node && (
        <g className="grow-node">
          <TreeNode id={node} tone="grown" />
        </g>
      )}
    </g>
  );
}

/** The tree, without the parts `grown` leaves out for a later step. */
function Tree({ hidden }: { hidden: { nodes: Node[]; edges: string[] } }) {
  return (
    <>
      {EDGES.filter(([from, to]) => !hidden.edges.includes(`${from}>${to}`)).map(([from, to]) => (
        <path key={`${from}>${to}`} d={edgeD(from, to)} fill="none" stroke={color('edge')} strokeWidth={2} />
      ))}
      <circle cx={ROOT.x} cy={ROOT.y} r={ROOT.r} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2} />
      <Envelope x={ROOT.x} y={ROOT.y} />
      {(Object.keys(NODES) as Node[])
        .filter((id) => !hidden.nodes.includes(id))
        .map((id) => (
          <TreeNode key={id} id={id} />
        ))}
    </>
  );
}

/** A message's way down the tree: root, a parent, then that parent's Other. */
function Route({ range, parent, leaf, stroke, lit }: { range: Range; parent: Node; leaf: Node; stroke: string; lit?: Range[] }) {
  const box = (id: Node) => {
    const n = NODES[id];
    return <rect x={n.x} y={n.y - NODE_H / 2} width={n.w} height={NODE_H} rx={9} fill="none" stroke={stroke} strokeWidth={4} />;
  };
  return (
    <g {...part(range, 'route', lit)}>
      <path className="draw" d={`${edgeD('root', parent)} ${edgeD(parent, leaf)}`} fill="none" stroke={stroke} strokeWidth={4} strokeLinecap="round" pathLength={1} />
      <g className="route-boxes">
        <circle cx={ROOT.x} cy={ROOT.y} r={ROOT.r} fill="none" stroke={stroke} strokeWidth={4} />
        {box(parent)}
        {box(leaf)}
      </g>
    </g>
  );
}

/* The actors, drawn as on the section maps (SystemMap.tsx). */

/** The support agent: a box holding a small intent tree, as on the maps. */
function SupportAgent() {
  const leaves = [-17, -6, 6, 17];
  return (
    <g>
      <rect x={-38} y={-25} width={76} height={50} rx={8} fill={color('node-bg')} stroke={color('node-border')} strokeWidth={2.5} />
      {[-12, 12].map((y) => (
        <line key={y} x1={-22} y1={0} x2={0} y2={y} stroke={color('node-border')} strokeWidth={2} />
      ))}
      {leaves.map((y, i) => (
        <line key={y} x1={0} y1={i < 2 ? -12 : 12} x2={22} y2={y} stroke={color('node-border')} strokeWidth={2} />
      ))}
      {[{ x: -22, y: 0 }, { x: 0, y: -12 }, { x: 0, y: 12 }, ...leaves.map((y) => ({ x: 22, y }))].map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 5 : 4} fill={i === 0 ? color('node-border') : color('surface')} stroke={color('node-border')} strokeWidth={1.5} />
      ))}
    </g>
  );
}

/** The system map's node for each actor: coming from the map, an actor moves in from there. */
const ACTOR_NODES: Record<string, string> = { customer: 'customers', support: 'support', expert: 'expert', me: 'me', coder: 'coder' };

const ACTORS: Record<string, { label: string; icon: ReactNode }> = {
  customer: { label: 'Customer', icon: <Person x={0} y={0} scale={1.7} fill={ALEX} /> },
  support: { label: 'Support agent', icon: <SupportAgent /> },
  expert: { label: 'Expert', icon: <Expert x={0} y={0} scale={1.7} headset /> },
  me: { label: 'Me', icon: <Me x={0} y={0} scale={1.7} /> },
  coder: { label: 'Coding agent', icon: <Agent x={0} y={0} scale={1.3} typing={1} /> },
};

interface Beat {
  title: string;
  actor?: keyof typeof ACTORS;
  /** One line; or, for a beat of several steps, one per step. */
  caption: ReactNode | ReactNode[];
  /** How many steps the beat stays for; one if left out. */
  steps?: number;
}

const LOOP: Beat[] = [
  { title: 'Step 1: a customer is locked out', actor: 'customer', caption: '' },
  // The message moves into the review screen, then the support agent's draft joins it.
  { title: 'Steps 2–3: every ticket gets a draft, but none is sent', actor: 'support', caption: ['', 'What’s wrong with it?'], steps: 2 },
  { title: 'Step 4: experts grade every draft', actor: 'expert', caption: 'Experts grade the draft while answering the ticket themselves.' },
  { title: 'One rejection, two unwritten rules', actor: 'expert', caption: 'Rules are hard to write down up front, but easy to spot in a draft.' },
  { title: 'Step 5: I specify the fix', actor: 'me', caption: 'I say where the fix goes and what it does.' },
  { title: 'Step 6: a coding agent implements it overnight', actor: 'coder', caption: 'Ready by morning, with an eval case and green CI.' },
];

/** The step the tree first shows in: when the coding agent grows its branch. */
const LOOP_GROWS = LOOP.reduce((n, { steps = 1 }) => n + steps, 0) - 1;

const ROUNDS_BEATS: Beat[] = [
  { title: 'Each rejection grows the tree by a branch', caption: 'The tree grows from rejections. Nobody designed it up front.', steps: 3 },
  { title: 'A message can only take one branch', caption: 'With two requests in one message, only one gets answered.' },
];

/** The titles, actors and captions of each step, cross-fading in place. */
function Beats({ beats }: { beats: Beat[] }) {
  // Consecutive steps with the same actor share one, so it stays put.
  // A beat's steps, first to last; the last beat stays to the end.
  const ranges: Range[] = [];
  beats.reduce((first, { steps = 1 }, i) => {
    ranges.push(i === beats.length - 1 ? [first] : [first, first + steps - 1]);
    return first + steps;
  }, 0);
  const runs: { actor: keyof typeof ACTORS; range: Range }[] = [];
  beats.forEach(({ actor }, i) => {
    if (!actor) return;
    const last = runs[runs.length - 1];
    const [first, end = first] = ranges[i];
    if (last && last.actor === actor) last.range = [last.range[0], end];
    else runs.push({ actor, range: [first, end] });
  });
  if (runs.length) runs[runs.length - 1].range = [runs[runs.length - 1].range[0]];
  const range = (i: number) => ranges[i];
  return (
    <>
      {beats.map(({ title }, i) => (
        <h2 key={title} {...part(range(i), 'stage-title fade')}>
          {title}
        </h2>
      ))}
      <div className="stage-actors">
        {runs.map(({ actor, range }) => (
          <div key={`${actor}${range[0]}`} {...part(range, 'stage-actor fade')}>
            <svg viewBox="-42 -32 84 64" aria-hidden="true" data-flip-from={`map-${ACTOR_NODES[actor] ?? ''}`}>
              {ACTORS[actor].icon}
            </svg>
            <span data-flip-from={`map-${ACTOR_NODES[actor] ?? ''}-label`}>{ACTORS[actor].label}</span>
          </div>
        ))}
        {beats.flatMap(({ caption }, i) =>
          Array.isArray(caption)
            ? caption.map((line, j) => {
                const [first, end] = range(i);
                const at = first + j;
                const last = j === caption.length - 1;
                return (
                  <p key={`${i}-${j}`} {...part(last ? [at, end] : [at, at], 'stage-caption fade')}>
                    {line}
                  </p>
                );
              })
            : [
                <p key={i} {...part(range(i), 'stage-caption fade')}>
                  {caption}
                </p>,
              ],
        )}
      </div>
    </>
  );
}

/* The review screen. */

const Icon = ({ children, viewBox }: { children: ReactNode; viewBox: string }) => (
  <svg className="card-icon" viewBox={viewBox} aria-hidden="true">
    {children}
  </svg>
);

function Card({ icon, who, children, range, lit, className = 'card fade', flipFrom, fromActor = true }: { icon: ReactNode; who: ReactNode; children: ReactNode; range: Range; lit: Range[]; className?: string; flipFrom?: string; fromActor?: boolean }) {
  return (
    <div {...part(range, className, lit)} data-flip-from={flipFrom} data-flip-delay={flipFrom ? 700 : undefined} data-from-actor={fromActor ? '' : undefined}>
      {icon}
      <div>
        <div className="card-who">{who}</div>
        <p>{children}</p>
      </div>
    </div>
  );
}

function ReviewScreen() {
  return (
    <div className="review-screen">
      <div {...part([1], 'screen-frame fade')}>
        <div className="screen-queue">
          <b>Annotation queue</b>
          <span>7 of 40</span>
        </div>
      </div>
      <div className="screen-body">
        <h3 {...part([1], 'fade')}>Customer message</h3>
        {/* Off at step 0: zoomed in to the middle of the stage. */}
        <Card
          range={[1]}
          lit={[[0, 2]]}
          className="card message"
          flipFrom="map-messages"
          fromActor={false}
          icon={
            <Icon viewBox="-18 -18 36 36">
              <Envelope x={0} y={0} />
            </Icon>
          }
          who={
            <>
              <b>Alex Carter</b> · Customer
            </>
          }
        >
          My account NSB01234 is locked and I can’t get in. Can you help?
        </Card>

        <h3 {...part([2], 'fade reply')}>Suggested reply</h3>
        <Card
          range={[2]}
          lit={[[2, 2]]}
          className="card fade reply"
          icon={
            <Icon viewBox="-18 -18 36 36">
              <Reply x={0} y={0} stroke={ALEX} />
            </Icon>
          }
          who={<b>Support agent</b>}
        >
          Dear Alex Carter, to help with your login, please reply with the email address on your account.
        </Card>

        <div {...part([3], 'verdict fade', [[3, 3]])} data-from-actor="">
          <h3>Verdict</h3>
          <span className="chip ok">✓ Approve</span>
          <span className="chip bad selected">✗ Reject</span>
          <span className="chip">Wording</span>
          <span className="chip selected">Wrong process</span>
        </div>

        <h3 {...part([4], 'fade')}>Comments</h3>
        <Card
          range={[4]}
          lit={[[4, 4]]}
          icon={
            <Icon viewBox="-27 -16 54 37">
              <Comment x={0} y={0} />
            </Icon>
          }
          who={
            <>
              <b>Jordan M.</b> · Expert
            </>
          }
        >
          We have the account number: never ask for what we can find. Locked: unlock link, or security if flagged.
        </Card>
        <Card
          range={[5]}
          lit={[[5]]}
          icon={
            <Icon viewBox="-27 -16 54 37">
              <Comment x={0} y={0} stroke={color('added')} />
            </Icon>
          }
          who={<b>Daniel F.</b>}
        >
          Coding agent: add an Account locked intent. Look the customer up, then send the unlock link or route to security.
        </Card>
      </div>
    </div>
  );
}

/* Rounds: new messages come in on the right; the support agent walks each
   down the tree to an Other, the draft is rejected, and the night grows the
   branch it was missing. Then a message with two requests: it goes down one
   branch, and the other request is left unanswered. */

const ROUNDS = [
  { quote: '“I forgot my password”', parent: 'access', leaf: 'accessOther', grows: { edge: ['access', 'reset'], node: 'reset' }, y: NODES.reset.y, fill: PALETTE[1] },
  { quote: '“Card blocked, I’m locked out”', parent: 'cards', leaf: 'cardsOther', grows: { edge: ['cards', 'locked'] }, y: NODES.cardsOther.y + 40, fill: PALETTE[2] },
] as const;

const ROUND_CARD = { x: 800, w: 440, h: 60 };

/** The last step: one message, two requests, one branch. */
function TwoRequests() {
  const step = ROUNDS.length + 1;
  const { x, w, h } = ROUND_CARD;
  const y = NODES.locked.y;
  const fill = PALETTE[3];
  return (
    <g>
      <g {...part([step], 'round-card', [[step]])}>
        <rect x={x} y={y - h / 2} width={w} height={h} rx={10} fill={color('surface')} stroke={color('node-border')} strokeWidth={2} />
        <Person x={x + 30} y={y} scale={0.9} fill={fill} />
        <text x={x + 56} y={y} dy="0.35em" fontSize={22} fill={color('text')}>
          “Locked out, and card blocked”
        </text>
      </g>
      <Route range={[step]} parent="access" leaf="locked" stroke={fill} />
    </g>
  );
}

function Rounds() {
  return (
    <>
      {ROUNDS.map((round, i) => {
        const range: Range = [i + 1];
        const { x, w, h } = ROUND_CARD;
        return (
          <g key={round.quote}>
            <g {...part(range, 'round-card', [[i + 1, i + 1]])}>
              <rect x={x} y={round.y - h / 2} width={w} height={h} rx={10} fill={color('surface')} stroke={color('node-border')} strokeWidth={2} />
              <Person x={x + 30} y={round.y} scale={0.9} fill={round.fill} />
              <text x={x + 56} y={round.y} dy="0.35em" fontSize={22} fill={color('text')}>
                {round.quote}
              </text>
              <g className="round-verdict">
                <Grade x={x + w - 30} y={round.y} ok={false} r={15} />
              </g>
            </g>
            <Route range={[i + 1, i + 1]} parent={round.parent} leaf={round.leaf} stroke={round.fill} />
            <Growth range={range} edge={round.grows.edge} node={'node' in round.grows ? round.grows.node : undefined} />
          </g>
        );
      })}
      <TwoRequests />
    </>
  );
}

/**
 * On my step, the shortcut I tried: the expert's comment straight to the
 * coding agent, with me left out. Its fixes came back rejected, so I stayed
 * in. No words; the notes tell it.
 */
function ShortcutTried() {
  return (
    <div {...part([5, 5], 'stage-shortcut fade')}>
      <svg viewBox="0 0 460 150" role="img" aria-label="Tried: the expert’s comment going straight to the coding agent, without me. Its fixes were rejected.">
        <defs>
          <marker id="shortcut-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 Z" fill={color('node-border')} />
          </marker>
        </defs>
        <g opacity={0.3}>
          <Me x={240} y={30} scale={1.3} />
        </g>
        <path d="M150,96 C200,126 290,126 330,100" fill="none" stroke={color('node-border')} strokeWidth={2.5} strokeDasharray="7 6" markerEnd="url(#shortcut-arrow)" />
        <Expert x={46} y={96} scale={1.5} headset />
        <Comment x={112} y={84} />
        <Agent x={386} y={96} scale={1.4} />
        <Grade x={428} y={60} ok={false} r={15} />
      </svg>
    </div>
  );
}

export function TestSuiteStage({ mode }: { mode: 'loop' | 'rounds' }) {
  const loop = mode === 'loop';
  const hidden = loop
    ? { nodes: ['reset', 'locked'] as Node[], edges: ['access>reset', 'access>locked', 'cards>locked'] }
    : { nodes: ['reset'] as Node[], edges: ['access>reset', 'cards>locked'] };
  return (
    <div className={`review-stage ${mode}`}>
      <svg
        className="stage-tree"
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        role="img"
        aria-label={
          loop
            ? 'After the expert’s rejection and my comment, the coding agent grows an Account locked intent in the support agent’s tree of intents.'
            : 'The intent tree grows one branch per rejected ticket: Password reset, then Card services as a second parent of Account locked. A message asking about a locked account and a blocked card goes down Account locked only.'
        }
      >
        <g {...(loop ? part([LOOP_GROWS], 'fade tree-base') : part([0], 'fade tree-base', [[0]]))}>
          <Tree hidden={hidden} />
        </g>
        {loop ? (
          <Growth range={[LOOP_GROWS]} edge={['access', 'locked']} node="locked" />
        ) : (
          <Rounds />
        )}
      </svg>
      {loop && <ReviewScreen />}
      {loop && <ShortcutTried />}
      <Beats beats={loop ? LOOP : ROUNDS_BEATS} />
    </div>
  );
}

/** How many <Step> clicks each mode's slide needs: one fewer than its steps. */
export const STEP_COUNT = { loop: LOOP_GROWS, rounds: ROUNDS.length + 1 };
