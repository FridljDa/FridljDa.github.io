import fs from 'fs';
import path from 'path';
import { test, expect } from '@playwright/test';
import yaml from 'js-yaml';
import { currentPosition, EXPERIENCE, experienceAt, type ExperienceItem } from '../src/data/experience';

/**
 * What agents read (llms.txt, index.md, each post's .md) is generated, and these
 * tests catch what generating can't: a component without a Markdown version, and
 * a résumé, synced from another repo, that disagrees with the site.
 */

const posts = fs
  .readdirSync(path.join(process.cwd(), 'src/content/blog'))
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => file.replace(/\.mdx?$/, ''));

/** Markdown without its code, where a tag or an import is meant to be there. */
function withoutCode(markdown: string): string {
  let fence = '';
  return markdown
    .split('\n')
    .filter((line) => {
      const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
      if (mark && !fence) {
        fence = mark;
        return false;
      }
      if (mark && mark.startsWith(fence)) {
        fence = '';
        return false;
      }
      return !fence;
    })
    .join('\n')
    .replace(/`[^`\n]*`/g, '');
}

test.describe('Pages for agents', () => {
  test('every post is clean Markdown that names its source', async ({ request }) => {
    test.slow();
    for (const post of posts) {
      const response = await request.get(`/post/${post}.md`);
      expect(response.status(), post).toBe(200);
      const markdown = await response.text();

      expect(markdown, post).toContain(`\ncanonical: https://danielfridljand.de/post/${post}\n`);
      expect(markdown, post).toMatch(/^description: ".+"$/m);

      const text = withoutCode(markdown);
      expect(text.match(/<\/?[A-Z][A-Za-z]*[^>]*>/g), `${post}: component code`).toBeNull();
      expect(text.match(/^(?:import|export) .*/gm), `${post}: imports`).toBeNull();
      expect(text.match(/\{\/\*|className=|style=/g), `${post}: JSX syntax`).toBeNull();
      expect(text.match(/\]\(\/[^)]*\)/g), `${post}: relative links`).toBeNull();
    }
  });

  test('a figure is described in the words it gives screen readers', async ({ request }) => {
    const markdown = await (await request.get('/post/first-level-support-automation.md')).text();
    const html = await (await request.get('/post/first-level-support-automation')).text();
    const label = html.match(/role="img" aria-label="([^"&]{40,})"/)?.[1];
    expect(label).toBeTruthy();
    expect(markdown).toContain(`> **Figure:** ${label}`);
  });

  test('a page points to its Markdown, and serves it to a client that asks', async ({ request }) => {
    for (const [page, markdown] of [['/', '/index.md'], [`/post/${posts[0]}`, `/post/${posts[0]}.md`]]) {
      const html = await request.get(page, { headers: { accept: 'text/html,*/*' } });
      expect(html.headers()['content-type']).toContain('text/html');
      expect(await html.text()).toMatch(new RegExp(`<link rel="alternate" type="text/markdown" href="[^"]*${markdown}"`));

      const asked = await request.get(page, { headers: { accept: 'text/markdown, text/html, */*' } });
      expect(asked.headers()['content-type']).toContain('text/markdown');
      expect(asked.headers()['vary']).toContain('Accept');
      expect(await asked.text()).toBe(await (await request.get(markdown)).text());
    }
  });

  test('llms.txt lists every post', async ({ request }) => {
    const llms = await (await request.get('/llms.txt')).text();
    for (const post of posts) {
      expect(llms).toContain(`(https://danielfridljand.de/post/${post}.md): `);
    }
  });

  test('a post is described once, published by its author', async ({ request }) => {
    const html = await (await request.get('/post/workflow-vs-agent')).text();
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const articles = schemas.filter((s) => /Article|BlogPosting/.test(s['@type']));
    expect(articles).toHaveLength(1);
    expect(articles[0].publisher.name).toBe('Daniel Fridljand');
  });
});

test.describe('Experience data', () => {
  test('the résumé only lists positions the site has, with the same dates', () => {
    type Entry = { company?: string; institution?: string; start_date: string; end_date: string };
    const { cv } = yaml.load(fs.readFileSync(path.join(process.cwd(), 'public/uploads/cv.yaml'), 'utf-8')) as {
      cv: { sections: Record<string, Entry[]> };
    };
    // The résumé's experience sections go by different names from version to version.
    const entries = Object.entries(cv.sections)
      .filter(([name]) => name === 'education' || name.endsWith('_experience'))
      .flatMap(([, section]) => section);
    expect(entries.length).toBeGreaterThan(3);
    const site = experienceAt().map((e) => `${e.company}: ${e.dateStart.slice(0, 7)} to ${e.dateEnd?.slice(0, 7) ?? 'present'}`);

    for (const entry of entries) {
      // The résumé adds abbreviations: "European Molecular Biology Laboratory (EMBL)".
      const name = (entry.company ?? entry.institution ?? '').replace(/ \(.*\)$/, '');
      expect(site).toContain(`${name}: ${entry.start_date} to ${entry.end_date}`);
    }
  });

  test('a new job takes over on its first day', () => {
    const [last, ...earlier] = EXPERIENCE;
    const next: ExperienceItem = { ...last, company: 'Next Employer', dateStart: '2100-02-01' };
    const items = [next, { ...last, dateEnd: '2100-01-31' }, ...earlier];

    const before = new Date('2100-01-15');
    expect(currentPosition(before, items).company).toBe(last.company);
    expect(currentPosition(before, items).dateEnd).toBeUndefined();

    const after = new Date('2100-02-01');
    expect(currentPosition(after, items).company).toBe('Next Employer');
    expect(experienceAt(after, items)[1].dateEnd).toBe('2100-01-31');
  });

  test('the current job introduces the site', () => {
    expect(currentPosition().bio).toBeTruthy();
  });
});
