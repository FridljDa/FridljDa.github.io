/**
 * Turns a post's MDX into plain Markdown, for /post/<slug>.md and the chat.
 *
 * The prose stays exactly as written: the MDX is parsed only to find what isn't
 * Markdown, and just those places are replaced. A drawn figure becomes its
 * description, taken from the component itself (the text screen readers get),
 * so the two can't drift apart.
 *
 * A component this file doesn't know stays in the output as it is, which fails
 * tests/agent-pages.spec.ts: add it below when a post uses a new one.
 */
import fs from 'fs';
import path from 'path';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import { SITE } from '../data/site';
import { APPROVAL_CURVE, SHADOW_TIMELINE } from '../components/figure-descriptions';
import { DESCRIPTIONS as AUTH } from '../components/AuthFigures';
import { DESCRIPTIONS as MCP_AUTH } from '../components/McpAuthFigures';
import { DESCRIPTIONS as QUOTE } from '../components/QuoteFigures';
import { FIGURES as DECISION } from '../components/DecisionFigures';
import { FIGURES as FORECAST } from '../components/ForecastFigures';
import { FIGURES as GCM } from '../components/GcmFigures';
import { FIGURES as IHW } from '../components/IhwFigures';
import { FIGURES as MEDIAN } from '../components/MedianFigures';
import { FIGURES as PIPELINE } from '../components/PipelineFigures';
import { FIGURES as PRICING } from '../components/PricingFigures';
import { EvidenceTable, FIGURES as SCRAP } from '../components/ScrapFigures';
import { FIGURES as TEAM } from '../components/TeamFigures';
import { PRESETS as AUTH_MAP } from '../components/AuthMap';
import { PRESETS as DECISION_MAP } from '../components/DecisionMap';
import { PRESETS as MCP_AUTH_MAP } from '../components/McpAuthMap';
import { PRESETS as PIPELINE_MAP } from '../components/PipelineMap';
import { PRESETS as QUOTE_MAP } from '../components/QuoteMap';
import { PRESETS as SYSTEM_MAP } from '../components/SystemMap';
import { PRESETS as TEAM_MAP } from '../components/TeamMap';
import type { ModelPerformanceData } from '../components/ModelPerformanceChart';

type Props = Record<string, string | undefined>;
/** The Markdown for a component, or undefined if it has none for these props. */
type Convert = (props: Props) => string | undefined;

/** The parts of a syntax tree node used here. */
interface Node {
  type: string;
  name?: string | null;
  url?: string;
  attributes?: { type: string; name?: string; value?: unknown }[];
  data?: { estree?: { body: { expression?: { type: string; value?: unknown } }[] } | null };
  children?: Node[];
  position?: { start: { offset?: number }; end: { offset?: number } };
}

/** `/post/x` → `https://…/post/x`, so a copied file keeps working links. */
export function absoluteUrl(url: string): string {
  return url.startsWith('/') && !url.startsWith('//') ? `${SITE.url}${url}` : url;
}

const figure = (text: string | undefined) => (text ? `> **Figure:** ${text.replace(/\s+/g, ' ').trim()}` : undefined);

function decode(html: string): string {
  const named: Record<string, string> = { lt: '<', gt: '>', quot: '"', amp: '&' };
  return html.replace(/&(?:#x([0-9a-f]+)|(lt|gt|quot|amp));/gi, (_, hex: string | undefined, name: string) =>
    hex ? String.fromCodePoint(parseInt(hex, 16)) : named[name]
  );
}

/** Figures that only carry their description in the drawing: read it from there. */
const drawn =
  (figures: Record<string, { component: ComponentType }>): Convert =>
  ({ name }) => {
    const entry = name ? figures[name] : undefined;
    if (!entry) return undefined;
    const html = renderToStaticMarkup(createElement(entry.component));
    const labels = [...html.matchAll(/role="img" aria-label="([^"]*)"/g)].map((m) => decode(m[1]));
    return figure([...new Set(labels)].join(' '));
  };

const described =
  (descriptions: Record<string, string>): Convert =>
  ({ name }) =>
    figure(name && descriptions[name]);

const map =
  (presets: Record<string, { description: string }>): Convert =>
  ({ preset }) =>
    figure(preset && presets[preset]?.description);

function table(component: ComponentType): string {
  const rows = [...renderToStaticMarkup(createElement(component)).matchAll(/<tr>(.*?)<\/tr>/gs)].map((row) =>
    [...row[1].matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/gs)].map((cell) => decode(cell[1].replace(/<[^>]+>/g, '')))
  );
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(rows[0]), line(rows[0].map(() => '---')), ...rows.slice(1).map(line)].join('\n');
}

const MODEL_DATA = '/data/model-performance.json';

function recommendedModels(): string {
  const { models } = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'public', MODEL_DATA), 'utf-8')
  ) as ModelPerformanceData;
  const names = (use: string) =>
    models.filter((m) => m.recommended === use).map((m) => m.name).join(', ') || 'No recommendations';
  return `- **Planning:** ${names('planning')}\n- **Execution:** ${names('execution')}`;
}

/** Components that stand for a figure or a widget and are replaced as a whole. */
const COMPONENTS: Record<string, Convert> = {
  AuthFigure: described(AUTH),
  McpAuthFigure: described(MCP_AUTH),
  QuoteFigure: described(QUOTE),
  DecisionFigure: drawn(DECISION),
  ForecastFigure: drawn(FORECAST),
  GcmFigure: drawn(GCM),
  IhwFigure: drawn(IHW),
  MedianFigure: drawn(MEDIAN),
  PipelineFigure: drawn(PIPELINE),
  PricingFigure: drawn(PRICING),
  ScrapFigure: drawn(SCRAP),
  TeamFigure: drawn(TEAM),
  AuthMap: map(AUTH_MAP),
  DecisionMap: map(DECISION_MAP),
  McpAuthMap: map(MCP_AUTH_MAP),
  PipelineMap: map(PIPELINE_MAP),
  QuoteMap: map(QUOTE_MAP),
  SystemMap: map(SYSTEM_MAP),
  TeamMap: map(TEAM_MAP),
  ApprovalCurve: () => figure(`${APPROVAL_CURVE.title}. ${APPROVAL_CURVE.desc}`),
  ShadowTimeline: () => figure(`${SHADOW_TIMELINE.title}. ${SHADOW_TIMELINE.desc}`),
  LoopAnimation: ({ description }) => figure(description),
  ThemedImage: ({ src, alt }) => src && `![${alt ?? ''}](${absoluteUrl(src)})`,
  EvidenceTable: () => table(EvidenceTable),
  ModelPerformanceChart: () =>
    figure(`Scatter plot of model performance against cost ([data as JSON](${absoluteUrl(MODEL_DATA)})).`),
  ModelRecommendations: recommendedModels,
  PasswordChecker: () => '> **Interactive:** a form on the web page that checks a guess at the secret password.',
  img: ({ src, alt }) => src && `![${alt ?? ''}](${absoluteUrl(src)})`,
  iframe: ({ src, title }) => src && `[${title ?? 'Embedded page'}](${absoluteUrl(src)})`,
};

/** Wrappers that only matter for the layout: their content stays, the tags go. */
const WRAPPERS: Record<string, Convert> = {
  AuthSteps: ({ figures, name, caption }) => {
    const text = described(figures === 'mcp' ? MCP_AUTH : AUTH)({ name });
    return text && `${text}\n\n*${caption}*\n\n`;
  },
  CodeMarks: () => '',
  div: () => '',
  figure: () => '',
  figcaption: () => '',
};

/** Attributes given as a string, `a="…"` or `a={"…"}`. */
function stringProps(node: Node): Props {
  const props: Props = {};
  for (const { name, value } of node.attributes ?? []) {
    if (!name) continue;
    if (typeof value === 'string') {
      props[name] = value;
    } else {
      const expression = (value as Node | null)?.data?.estree?.body[0]?.expression;
      if (typeof expression?.value === 'string') props[name] = expression.value;
    }
  }
  return props;
}

const parser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkMdx);

export function mdxToMarkdown(source: string): string {
  const edits: { start: number; end: number; text: string }[] = [];
  const at = (node: Node) => ({ start: node.position!.start.offset!, end: node.position!.end.offset! });

  const visit = (node: Node): void => {
    if (node.type === 'mdxjsEsm') {
      edits.push({ ...at(node), text: '' });
      return;
    }
    if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') {
      // An expression without a body is a comment.
      if (!node.data?.estree?.body.length) edits.push({ ...at(node), text: '' });
      return;
    }
    if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      const name = node.name ?? '';
      const { start, end } = at(node);
      const children = node.children ?? [];

      // A video's address is on the <source> inside it.
      const replacement =
        name === 'video'
          ? children.filter((c) => c.name === 'source').map((c) => `[Video](${absoluteUrl(stringProps(c).src ?? '')})`).join('\n')
          : COMPONENTS[name]?.(stringProps(node));
      if (replacement) {
        edits.push({ start, end, text: replacement });
        return;
      }
      const before = name === 'Mark' ? '`' : WRAPPERS[name]?.(stringProps(node));
      if (before !== undefined && children.length > 0) {
        edits.push({ start, end: at(children[0]).start, text: before });
        edits.push({ start: at(children.at(-1)!).end, end, text: name === 'Mark' ? '`' : '' });
      }
    }
    if ((node.type === 'link' || node.type === 'image') && node.url && absoluteUrl(node.url) !== node.url) {
      const { start, end } = at(node);
      const open = source.slice(start, end).lastIndexOf(`](${node.url}`);
      if (open >= 0) {
        const urlStart = start + open + 2;
        edits.push({ start: urlStart, end: urlStart, text: SITE.url });
      }
    }
    node.children?.forEach(visit);
  };
  visit(parser.parse(source) as Node);

  let markdown = '';
  let position = 0;
  for (const { start, end, text } of edits.sort((a, b) => a.start - b.start || a.end - b.end)) {
    markdown += source.slice(position, start) + text;
    position = end;
  }
  return (markdown + source.slice(position)).trim() + '\n';
}
