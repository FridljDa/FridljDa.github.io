# Slides for a talk on a blog post

`<slug>.mdx` in this directory, where `<slug>` is the blog post's filename
without extension. How to run a deck is in `README.md` here:
`/post/<slug>/presentation` is the live deck (reveal.js, S for the speaker
view), and the post's header links it. `?print` shows every slide complete,
`?print&notes` each with its speaker notes. There are no PDFs: the live deck
is what the post links.

```mdx
---
minutes: 35   # how long the talk runs, without questions
---

import Slide from '../../../components/presentation/Slide.astro';
import Notes from '../../../components/presentation/Notes.astro';
import SystemMap from '../../../components/SystemMap.astro';

<Slide title="The whole system">
<SystemMap preset="overview" />

<Notes>
- A cue for what to say.
</Notes>
</Slide>
```

Layouts, set with `layout`: `figure` (the default: a title and one figure),
`split` (text left, figure or a second text column right), `statement` (one
line or two, no title) and `title` (the opening slide). See
`src/components/presentation/Slide.astro`.

A slide builds up one step per click: `<Slide build>` shows its list items one
at a time, and any other element waits for its click with `class="fragment"`.
The print view shows every slide complete. Build where the
argument has steps (a list of points, one screenshot after another), not on
every slide.

Motion stays small: slides fade into each other, a step rises a few pixels
into place, and a screenshot drops onto its pile. reveal.js's other effects
(slide, zoom and 3D transitions, Auto-Animate, dimming earlier steps) were
tried against this deck and left out as more distracting than helpful.
One exception, used wherever the next slide shows a part again (see the
root `AGENTS.md`): moving on from a slide to the next, a part marked
`data-flip-from="key"` flies in from where the slide before drew the part
marked `data-flip="key"` (the system map marks every node `map-<id>` and
every edge `map-<edge>`, every label `map-<id>-label`), so the stage's
customer, its label and its message come out of the map, and the guards
slide's factory out of step 7's. `data-flip-delay` (ms) lets a part go
after the others on the same click: the message follows the customer.
The first system map walks one message round the loop, a hop a click
(`<SystemMap walk>`, with a `<Step>` per hop): it moves, and the hop's
number comes up. The deck numbers every hop from the customer
(`customerFirst`), and the stage titles use the same numbers.
A figure may move when the motion is its point: a loop that runs flows while
its slide is up, and a figure that changes does so a click at a time, never as
a clip that plays on its own.

One picture per idea, kept in place: when slides tell one story about the
same thing, they share one layout, and a click changes only what the story
changes, so the eye finds the difference at once. A slide that moves through
steps takes a `<Step>` per click (its notes are that step's, shown in the
speaker view), and its parts carry `data-on="first-last"`; the presentation
page sets `is-on` on the parts of the current step. The Missing Test Suite
follows one ticket on a stage (`src/components/TestSuiteStage.tsx`): its tree
on the left, the review screen on the right, whoever acts and one line under
the tree. Maps that change a click at a time are stacked in a `.layers` div,
one per step, and cross-fade; consecutive slides with the same map keep it the
same size (a caption on both, or on neither), so a slide change reads as a
click.
When a slide reuses points from the one before, it keeps that slide's grid:
the points that still hold stay where they were, unchanged, and the rest
fade back or give way. The Missing Test Suite's agent slide
(`src/components/TestSuiteWhyAgent.astro`) keeps two of the conditions
tiles in place under a new heading.

## Find the talk first

As with LinkedIn, a talk is not the post read aloud. Ask what the audience
should remember, then order the slides as a story. Unlike LinkedIn, a talk has
room: about 1 to 1.5 minutes per slide, and a post of about 2,300 words reads
aloud in under 20 minutes. A longer slot gets the post's own story told in more
depth, drawn from the posts it links to, not new claims. A shorter one keeps
the post's argument and moves the detail into the notes: The Missing Test
Suite's 20-minute version still walks one ticket through every step, but its
evals, failure triage and lessons that aren't about the bottleneck are a line
in the notes, not slides of their own.

What a talk takes as given goes on a slide of its own, early: The Missing Test
Suite's opens by saying that whether to build a workflow or an agent was
decided early, is a talk of its own, and is taken as fixed.

## Slides

A slide is read by people who look up for a few seconds and then look away.
Each one makes one point, in its title, and shows the evidence for it, as a
figure where one can carry it (the assertion–evidence structure). Some text
stays, so whoever looked away can catch up: the title, and at most two or
three short lines.

- **Title: the point, as a sentence.** "Every question mark is a decision only
  the experts can make", not "The grid".
- **Lean text.** Review every line for words to drop without losing what it
  means: "Every real ticket gets a draft. None is sent." Lines say what the
  figure doesn't; the argument goes in the notes.
- **A visual wherever one carries the point.** Use the post's drawn figures
  first (`SystemMap`, `PipelineFigure`, ...), imported so they stay vectors,
  and the mockups' light PNGs as plain Markdown images. An animation shows
  its last frame, the PNG under `/images/blog/animations/`. Where a slide
  needs a visual the post lacks (a list of conditions, a concept), draw it
  for the deck in the post's style, with the icons and palette of
  `src/remotion/shared.tsx`: The Missing Test Suite's are in
  `src/components/TestSuiteSlideFigures.tsx`. A slide of bullets alone is a
  slide still waiting for its visual.
- **Other people's work as screenshots of it**, not of your own posts: a
  `.collage` of tilted, overlapping screenshots, one per click, shows a
  growing body of sources. Take them in the browser and keep the page's top:
  site, title, author or date. Link each to its source. The Missing Test
  Suite's is `src/components/TestSuiteCollage.astro`, shown again, all at
  once, where the talk comes back to the sources' case.
- **The running example is said to be invented** where it first appears (see
  the root `AGENTS.md`): out loud, from the notes, is enough. The notes describe the project in
  generic terms, like the post.
- **No occasion.** Like posts, a deck never names who it is for or why it was
  given, in the slides, the notes or the file name.
- **Links on the words**, as in posts.

## Speaker notes: cues, not a script

The notes are glanced at mid-sentence, so they are prompts, not prose to read
out. Keep them minimal:

- **At most three bullets** a slide or step; the conditions slide, with one
  per figure part, is the exception.
- **One short line each**, a fragment where it reads: "Blast radius: one
  discarded draft." Not the sentence you will say around it.
- **Only what the slide doesn't show**: the point to make, a fact or number to
  get right, a question to ask the room, a link. Never repeat the title.
- Cut anything you would say anyway without the note.

## QR code on the closing slide

The closing slide shows a QR code to the post, a static SVG in
`src/assets/images/qr/<slug>.svg`. To make one for another deck, in a scratch
directory run `npm i qrcode`, then:

```sh
node -e "require('qrcode').toString('https://danielfridljand.de/post/<slug>',{type:'svg',margin:2,color:{dark:'#111827',light:'#ffffff'}},(e,s)=>require('fs').writeFileSync('<repo>/src/assets/images/qr/<slug>.svg',s))"
```

Scan it from a screenshot before merging.
