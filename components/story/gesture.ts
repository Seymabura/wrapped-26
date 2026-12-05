export interface GesturePoint { x: number; y: number }

export type GestureAction = "ignore" | "move" | "pause" | "next" | "previous";

export function classifyGesture({
  start,
  end,
  viewportWidth,
  manualScroll = false,
  held = false,
  moved = false,
}: {
  start: GesturePoint;
  end: GesturePoint;
  viewportWidth: number;
  manualScroll?: boolean;
  held?: boolean;
  moved?: boolean;
}): GestureAction {
  if (manualScroll) return "ignore";
  if (moved || Math.hypot(end.x - start.x, end.y - start.y) > 10) return "move";
  if (held) return "pause";
  return end.x < viewportWidth / 2 ? "previous" : "next";
}
