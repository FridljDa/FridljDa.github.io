/**
 * The videos `npm run video` renders (render.mjs): each a composition, and
 * its cover a still. Videos are compositions in src/remotion/, like the
 * posts' animations.
 */
import { Composition, Still, registerRoot } from 'remotion';
import { FPS } from '../../src/remotion/shared';
import { TEST_SUITE_VIDEO, TestSuiteVideo, TestSuiteVideoCover } from '../../src/remotion/TestSuiteVideo';

const Videos = () => (
  <>
    <Composition
      id="the-missing-test-suite"
      component={TestSuiteVideo}
      durationInFrames={TEST_SUITE_VIDEO.frames}
      fps={FPS}
      width={TEST_SUITE_VIDEO.width}
      height={TEST_SUITE_VIDEO.height}
    />
    <Still id="the-missing-test-suite-cover" component={TestSuiteVideoCover} width={TEST_SUITE_VIDEO.width} height={TEST_SUITE_VIDEO.height} />
  </>
);

registerRoot(Videos);
