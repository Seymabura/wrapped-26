import type { ReactNode } from "react";
import type { ThemeName } from "../../lib/theme";
import type { WrappedStats } from "../../lib/types";

export interface StoryScreenContext {
  stats: WrappedStats;
  index: number;
  total: number;
}

export interface StoryScreen {
  id: string;
  theme: ThemeName;
  durationMs?: number;
  /** Return false when the story has no meaningful data for this screen. */
  isAvailable?: (stats: WrappedStats) => boolean;
  render: (context: StoryScreenContext) => ReactNode;
}
