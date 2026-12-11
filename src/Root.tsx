import React from "react";
import { Composition } from "remotion";
import { AmponKaLangShort, AMPON_FRAMES } from "./scenes/AmponKaLangShort";
import { PinoyClipShort, PINOY_CLIP_FRAMES } from "./scenes/PinoyClipShort";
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
      id="AmponKaLangShort"
      component={AmponKaLangShort}
      durationInFrames={AMPON_FRAMES}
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
