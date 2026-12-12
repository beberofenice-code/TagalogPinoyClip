import React from "react";
import { Composition } from "remotion";
import { PinoyClipShort, PINOY_CLIP_FRAMES } from "./scenes/PinoyClipShort";
import { PutoNiNanayShort, PUTO_FRAMES } from "./scenes/PutoNiNanayShort";
import { PinoyVerificationShowcase, PINOY_VERIFICATION_FRAMES } from "./scenes/PinoyVerificationShowcase";
import { StarterShort, STARTER_FRAMES } from "./scenes/StarterShort";
import { VerificationShowcase, VERIFICATION_FRAMES } from "./scenes/VerificationShowcase";
import { FPS, HEIGHT, WIDTH } from "./scenes/pinoyClipStory";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="PinoyClipShort"
      component={PinoyClipShort}
      durationInFrames={PINOY_CLIP_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="PutoNiNanayShort"
      component={PutoNiNanayShort}
      durationInFrames={PUTO_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="PinoyVerificationShowcase"
      component={PinoyVerificationShowcase}
      durationInFrames={PINOY_VERIFICATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="StarterShort"
      component={StarterShort}
      durationInFrames={STARTER_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
    <Composition
      id="VerificationShowcase"
      component={VerificationShowcase}
      durationInFrames={VERIFICATION_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  </>
);
