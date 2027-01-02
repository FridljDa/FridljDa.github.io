# Agent notes

This file holds rules that span the repo. Details live in an `AGENTS.md` in the directory they cover, as deep as fits; read the one nearest to the files you change, and put new details there rather than here. Don't put one under `src/pages/`: Astro turns every `.md` file there into a page.

Instructions for coding agents go in these files, so any agent can use them:
no rules file for a single tool (`.cursorrules`, `CLAUDE.md`), and a skill goes in
`.agents/skills/`. Where a tool can't read the shared file, link to it rather
than copying it.

## Working on the site

An Astro site rendered on request, with React components, Tailwind and MDX posts.
Setup is in `README.md`, hosting on Render in `DEPLOYMENT.md`.

- Start a branch from an up-to-date `origin/master`.
- `npm run dev` serves http://localhost:4321. The chat needs `GEMINI_API_KEY`,
  and the real quota is small: use `npm run dev:fake`, which runs the chat against
  a fake Gemini (`scripts/fake-gemini.mjs`), unless you need a real answer.
- `dev` and `preview` pass `--ignore-lock` to keep the server in the foreground.
  Without it, Astro moves a server that an agent starts into the background,
  which stops the fake Gemini and `npm test`'s own server.
- Before a pull request, run `npx tsc --noEmit`, `npm run build` and `npm test`.
  The tests use the server on port 4321 and start the dev server if there is none.
  The type check also fails on unused imports, variables and parameters: delete
  them rather than silencing it.

## Three readers: agent, laptop, phone

Every change to the site is for three readers, so consider and check all three:

- **An AI agent** reads `llms.txt`, `index.md`, a post's `.md` and the
  structured data. It gets the full detail as text, with nothing that only
  exists in a drawing or behind JavaScript.
- **A person on a laptop** skims: the point first, detail on demand. Check at
  about 1440×900.
- **A person on a phone** has one narrow column: nothing wider than the screen,
  nothing hidden under the chat button, buttons easy to tap. Check at about
  390×844.

They may get a different amount of detail, never different facts.

## Pull requests: merge when CI passes

The owner reviews the deployed site, not pull requests, and iterates from
there. So once every check has passed on a pull request's current head and it
has no merge conflict, squash-merge it without asking. Before merging a change
to a page, look at it in the browser (for a deck, click through every slide
and every click), since nobody else will before it goes live.

## Images: full resolution, no Astro Image pipeline

Raster images are served as **original files** via plain `<img src="/images/...">` tags. The browser downscales in CSS (`object-cover`, Tailwind width classes).

We intentionally **do not** use `astro:assets` (`<Image />`, `srcset`, WebP conversion, or `/_image` resizing) for site images. An Astro Image experiment (commit `331996c`) produced noticeably soft results on high-DPI screens because pre-generated small variants cannot match browser downscaling from full-resolution sources.

**Tradeoff accepted:** larger downloads and slightly slower loads on slow connections. **Priority:** visual sharpness over bandwidth.

A large PNG may be shown as a **lossless** WebP with the same dimensions
(identical pixels, fewer bytes; the site's bandwidth allowance is small). Check
that the pixels match, and in a post's frontmatter keep the PNG as
`socialImage`, which link previews use.

Assets live under `src/assets/images/` with `public/images` symlinked for stable `/images/...` URLs in MDX and frontmatter. Do not reintroduce responsive image optimization without explicit owner approval.

## Facts: written once, generated everywhere else

`src/data/` holds the facts about the owner. The home page, `index.md`,
`llms.txt`, the structured data and the chat's context are generated from it, and
each post's `.md` from its MDX, so never write such a fact (an employer, a
number, a list of posts) into a page or a static file by hand.

- **Jobs:** `src/data/experience.ts`. `short` is what people see first and
  `description` is the full record for agents; both state the same facts. The
  current job follows from the dates, so a new one is added ahead of time and
  appears on its `dateStart`.
- **Figures in `.md` files:** each becomes the description it gives screen
  readers (`src/utils/mdx-to-markdown.ts`). Add a new component there.
- **Résumé:** `public/uploads/cv.yaml` and `resume.pdf` are synced from the
  CV_management repo, so change them there, not here.

`tests/agent-pages.spec.ts` fails on component code left in a post's Markdown,
a post missing from `llms.txt`, or an employer or date in the résumé that
differs from the site.

## Adaptations (LinkedIn, presentations)

LinkedIn versions of blog posts are written by hand: read `src/content/adaptations/linkedin/AGENTS.md` before writing one. So are slides for a talk on a post: `src/content/adaptations/presentation/AGENTS.md`.

## Examples: invented, never passed off as the project

Posts about client work explain through one concrete running example
(Northstar Bank, Alex Carter, a locked account), because a concrete case teaches
better than an abstract one. The example is invented to protect the client, so
never present it as the real project. Say it is invented before or where it
first appears ("The running example is invented to protect the client, but the
project behind it is real"), and describe the project itself only in generic
terms: "a customer support automation", not "a bank's support automation" or
"our support team at Northstar Bank". Figures and mockups may show the invented
names.

## Posts stand on their own

A post never says why it was written or who it is for. It does not address,
name or hint at a particular company, team or role as its reader or occasion
("for the X team", "as X does it", "what X looks for"). Naming tools,
open-source projects and cited sources is fine. So is naming a place the
owner works or has worked at (TNG Technology Consulting, EMBL, ETH Zürich,
Stanford), since the CV makes that public, for example where a talk is
given. Never name a client, or a company from any other context that isn't
public knowledge, such as a job application: describe a client only in
generic terms, as in the section above. The same applies to
adaptations, file names, slugs, frontmatter, figure text, commit messages and PR
descriptions, since this repo is public.

## Links in the text, no source lists

A post has no Sources, References or Further reading section, and no list of
links at the end. A source worth giving is a hyperlink on the words of the claim
it supports, where that claim is made. A source that fits nowhere in the text is
not worth giving.

## Reference posts: recent and heavily iterated

When writing or reviewing a post, take your cues on structure, figures and
tone from posts that are **recent** and that the owner **iterated on a lot**.
They hold the current house style and the owner's corrections; older posts and
posts committed once or twice predate both, so don't copy their habits (Mermaid
diagrams, long prose without figures, unsourced claims).

Find them from the history rather than a list kept here, which goes stale:
count commits per post, and look at when they were made. The commit count of
the post's own drawn figures (`src/components/<Name>Figures.tsx`,
`<Name>Map.tsx`) counts as well. A shallow clone hides most of the history, so
run `git fetch --unshallow` first.

```sh
for f in src/content/blog/*.mdx; do
  echo "$(git log --oneline -- "$f" | wc -l) $(git log -1 --format=%cs -- "$f") $f"
done | sort -rn | head
```

In October 2026 these were Workflow or Agent, The Missing Test Suite and
Architecture of a First-Level Support Automation. Kernel to Attention has many commits, but most
are from April, so it is not a reference.

## Slides and videos: carry what the next one shows too

When a slide or a video scene shows something the one before also showed
(the bottle, a figure's box, the agent), move it from where it was to where
it goes, rather than fading it out and back in. Viewers then see one thing
moving, not two things that look alike. Take that whenever it is easy. In a
deck: `data-flip` (`src/content/adaptations/presentation/AGENTS.md`). In a
video: `carry` on the scene (`src/remotion/AGENTS.md`).

## Figures: one style per post

All figures within a blog post share one visual style. Drawn figures, mockups and the section maps: `src/components/AGENTS.md`. Animations: `src/remotion/AGENTS.md`.
