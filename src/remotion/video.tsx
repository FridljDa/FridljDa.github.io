/**
 * The frame every LinkedIn video shares (TestSuiteVideo.tsx,
 * WorkflowAgentVideo.tsx): 1080×1350 (4:5), the post's title and my name on
 * top, a caption under them, the scene below, and a progress bar at the
 * bottom. Scenes follow each other out and in through white; each caption
 * fades in over the last. See src/remotion/AGENTS.md, Videos.
 */
import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, spring } from 'remotion';
import { FPS, color, progress } from './shared';

export const W = 1080;
export const H = 1350;
const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, system-ui, sans-serif`;
/** Where a scene is drawn: the full width, under the caption. */
export const STAGE = { top: 356, height: 944 };
/** Frames one scene fades out and the next fades in over, through white. */
const FADE = 16;

/** Grows from nothing to full size, with a little overshoot, from frame `at`. */
/** How long a scene takes to hand an element over: the rest fades out, then it moves. */
export const HANDOVER = 16;

export const pop = (frame: number, at: number) => (frame < at ? 0 : spring({ frame: frame - at, fps: FPS, config: { damping: 14, mass: 0.6 } }));
/** Fades in while rising into place. */
export const rise = (t: number, by = 18): CSSProperties => ({ opacity: t, transform: `translateY(${(1 - t) * by}px)` });

export interface Scene {
  frames: number;
  draw: (frame: number) => ReactNode;
  /** Each caption from the frame it comes in at, counted from the scene's start. */
  captions: [number, string][];
  /**
   * Picks up where the scene before left off, with no fade through white:
   * that scene has faded out all but what it hands over, and this one starts
   * by drawing that where it was, then moves it and brings in the rest.
   */
  carry?: boolean;
}

/** The scenes laid end to end: where each starts, every caption's frame, and the length. */
export function sequence(scenes: Scene[]) {
  const timeline = scenes.map((scene, i) => ({ ...scene, start: scenes.slice(0, i).reduce((sum, s) => sum + s.frames, 0) }));
  return {
    timeline,
    captions: timeline.flatMap(({ start, captions }) => captions.map(([at, text]) => ({ at: start + at, text }))),
    frames: timeline.reduce((sum, s) => sum + s.frames, 0),
  };
}

type Sequence = ReturnType<typeof sequence>;

function Captions({ frame, captions }: { frame: number; captions: Sequence['captions'] }) {
  const i = captions.findLastIndex(({ at }) => at <= frame);
  const style: CSSProperties = {
    position: 'absolute',
    top: 124,
    left: 72,
    right: 72,
    margin: 0,
    fontSize: 52,
    lineHeight: 1.2,
    fontWeight: 650,
    letterSpacing: '-0.01em',
    textWrap: 'pretty',
  } as CSSProperties;
  const current = captions[i];
  const previous = captions[i - 1];
  const t = current.at === 0 ? 1 : progress(frame, current.at + 4, current.at + 14);
  const gone = progress(frame, current.at, current.at + 6);
  return (
    <>
      {previous && gone < 1 && <p style={{ ...style, opacity: 1 - gone }}>{previous.text}</p>}
      <p style={{ ...style, ...rise(t, 12) }}>{current.text}</p>
    </>
  );
}

export function Video({ title, video, frame }: { title: string; video: Sequence; frame: number }) {
  const { timeline, captions, frames } = video;
  return (
    <AbsoluteFill style={{ background: color('surface'), color: color('text'), fontFamily: FONT }}>
      <div style={{ position: 'absolute', top: 56, left: 72, right: 72, display: 'flex', justifyContent: 'space-between', fontSize: 30, color: color('muted') }}>
        <b style={{ color: color('text'), fontWeight: 600 }}>{title}</b>
        <span>Daniel Fridljand</span>
      </div>
      <Captions frame={frame} captions={captions} />
      {timeline.map(({ start, frames: length, draw, carry }, i) => {
        const local = frame - start;
        const last = i === timeline.length - 1;
        const handsOver = timeline[i + 1]?.carry ?? false;
        if (local < 0 || (!last && local >= length + (handsOver ? 0 : FADE / 2))) return null;
        // Out through white: this scene leaves, then the next one comes in.
        // A scene that carries something over skips the white both ways.
        const fadeIn = i === 0 || carry ? 1 : progress(local, FADE / 2, FADE);
        const fadeOut = last || handsOver ? 1 : 1 - progress(local, length, length + FADE / 2);
        const opacity = fadeIn * fadeOut;
        return (
          <div key={start} style={{ position: 'absolute', top: STAGE.top, left: 0, width: W, height: STAGE.height, opacity }}>
            {draw(local)}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(frame / (frames - 1)) * 100}%`, background: color('added') }} />
    </AbsoluteFill>
  );
}

/** Where to read more, at the end of every video. */
export const SITE = 'danielfridljand.de';
