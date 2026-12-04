"use client";

import { StoryPlayer } from "./StoryPlayer";
import { openingStoryScreens } from "./story-screens";

export default function WrappedStory() {
  return <StoryPlayer screens={openingStoryScreens} />;
}
