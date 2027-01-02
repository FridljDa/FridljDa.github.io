/**
 * Descriptions of the figures drawn in .astro files, for screen readers and for
 * the post's Markdown (src/utils/mdx-to-markdown.ts). A .ts file, because
 * TypeScript can't import from an .astro file's frontmatter.
 */
export const APPROVAL_CURVE = {
  title: 'First-pass approval rate on new tickets, round after round of grading',
  desc:
    'Schematic of what the loop is meant to do, not measured. The share of drafts for new tickets that experts ' +
    'approve on first review stays flat while a round of drafts is graded and rises when the nightly run ships the ' +
    'fixes that round exposed. Common requests get fixed first, so each step is smaller than the last, and the rate ' +
    'levels off below 100%: the long tail of rare and new requests stays.',
};

export const SHADOW_TIMELINE = {
  title: 'Responses reviewed by experts over time, shadow first versus shadow after offline tuning',
  desc:
    'Schematic. Both projects start at the same time and have the same reviewer capacity. One goes into shadow ' +
    'deployment almost immediately, and experts grade and comment on its responses from then on. The other spends ' +
    'the first stretch iterating offline, with experts seeing only a handful of responses in each weekly demo, and ' +
    'only then goes into shadow. From that point both collect at the same rate, so the lead from the early start is ' +
    'never made up.',
};
