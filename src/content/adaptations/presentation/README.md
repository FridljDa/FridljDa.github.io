# Presenting the slides

Each `<slug>.mdx` here is the deck for a talk on the blog post `<slug>`. The
site serves it as a live slide deck, run by [reveal.js](https://revealjs.com/),
and the post links it in its header.

## Start the slides on your laptop

```sh
npm install
npm run dev
```

Then open <http://localhost:4321/post/the-missing-test-suite/presentation>.
Use another deck's slug in place of `the-missing-test-suite`.

The local server needs no internet connection once `npm install` has run. The
same deck is also online at
<https://danielfridljand.de/post/the-missing-test-suite/presentation>.

## Keys

| Key | Does |
| --- | --- |
| → or Space | Next step: the next item on a slide that builds, else the next slide |
| ← | Back |
| S | Speaker view in a new window: this slide, the next, the notes, a timer and pacing |
| F | Fullscreen |
| Esc or O | Overview of all slides |
| B or . | Black screen; again to come back |
| ? | All shortcuts |

With a projector: press **S**, move the speaker view to your laptop's screen
and the deck to the projector, then press **F** in the deck. Allow pop-ups for
localhost if the speaker view doesn't open. Both windows stay in step whichever
one you click through. The pacing clock spreads the deck's `minutes` (in its
frontmatter) over the slides.

The URL keeps the slide you're on (`…/presentation#/5`), so a reload stays
there.

## Reading or printing the notes

- `/post/<slug>/presentation?print`: every slide complete, one after another.
- `/post/<slug>/presentation?print&notes`: each slide with its speaker notes,
  for rehearsing. Print it from the browser for a paper copy (A4, a slide and
  its notes per page).

## Writing a deck

See `AGENTS.md` in this directory for the layouts, how a slide builds step by
step, and the rules for what goes on a slide.
