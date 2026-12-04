"use client";

import { StoryPlayer } from "./StoryPlayer";
import { wrappedStoryScreens } from "./story-screens";

export default function WrappedStory() {
  return <StoryPlayer screens={wrappedStoryScreens} />;
}
