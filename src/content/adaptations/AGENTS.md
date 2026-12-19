# Adaptations of blog posts

Versions of blog posts for other channels. They are never listed on the site:
nothing that builds the site's pages, sitemap, `llms.txt` or chat context reads
them, only the unlisted, noindex copy pages under `/post/<slug>/`.

## LinkedIn

Written by hand, one file per post in `linkedin/`. Not every post gets one. See
`linkedin/AGENTS.md`.

## Presentation

Slides for a talk on a post, written by hand as MDX, one file per post in
`presentation/`, shown as a live deck. The one exception to the rule above: a
post with slides links them in its header. See `presentation/AGENTS.md`.

## Video

A video of a talk, posted on LinkedIn with its own `linkedin/<slug>.<name>.md`.
It is a Remotion composition, not a file in this directory: see
`src/remotion/AGENTS.md`.
