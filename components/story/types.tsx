import type { ReactNode } from "react";
import type { ThemeName } from "../../lib/theme";
import type { ArchiveData, WrappedStats } from "../../lib/types";

export interface StoryScreenContext {
  stats: WrappedStats;
  archive: ArchiveData;
  username: string;
  index: number;
  total: number;
  onRestart: () => void;
  onExit: () => void;
  onPause: () => void;
  onResume: () => void;
  media: Map<string, File[]>;
}

export interface StoryExtras { media: Map<string, File[]> }

export interface StoryScreen {
  id: string;
  theme: ThemeName;
  durationMs?: number;
  manualAdvance?: boolean;
  /** Return false when the story has no meaningful data for this screen. */
  isAvailable?: (stats: WrappedStats, extras: StoryExtras) => boolean;
  render: (context: StoryScreenContext) => ReactNode;
}
