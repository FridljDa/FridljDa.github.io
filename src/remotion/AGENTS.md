# Animated figures (Remotion)

Animations in posts are Remotion compositions in this directory, embedded with
`<LoopAnimation name="..." />` (`src/components/LoopAnimation.astro`). They
follow the figure style in `src/components/AGENTS.md`; `shared.tsx` holds the
icons every figure uses.

Every frame is a pure function of the frame number, and the last frame is the
resting state: reduced motion shows it, and without JavaScript a PNG of it. Keep
text inside them to short labels.

After changing a composition, regenerate its PNG with
`npm run animation:stills` (dev server running) and commit only the PNGs that
changed on purpose.

## Videos

A video for LinkedIn is a composition here too, such as
`TestSuiteVideo.tsx` or `WorkflowAgentVideo.tsx`, registered in
`scripts/video/entry.tsx`. They share one frame, `video.tsx`: title, caption,
scenes and progress bar, so every video looks the same. It reuses the
post's figures, from their parts or exported timings (`SHADOW_LOOP_BEATS`),
so a figure changed in the post changes in the video.

Scenes fade into each other through white, except where the next scene
shows something this one does: then the next scene sets `carry`, this one
fades out everything else in its last frames (`HANDOVER`), and the next one
starts by drawing that thing exactly where it was, then moves it. The
bottle into The Missing Test Suite's close and the agent through Workflow
or Agent's last three scenes work this way. Check a hand-over by comparing
the frames on either side of the cut: they should match.

Make it for a phone, not a screen: 4:5 (1080×1350), under a minute, a few
large figures, and the words as captions, since feeds play it muted. A
caption says one thing and stays up long enough to read. Leave out what
needs the talk's voice to make sense; the slides go in a comment.

`npm run video` renders every video and its cover to `tmp/video/`;
`npm run video -- <id>` renders one. The MP4 is not committed, since each
render would add megabytes to the history: render it again from the
composition. The renderer lives in `scripts/video/`, apart from the site's
dependencies, and is pinned to the site's `remotion` version: bump both
together.
