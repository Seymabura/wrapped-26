export interface GesturePoint { x: number; y: number }

export type GestureAction = "move" | "next" | "previous";

export function classifyGesture({
  start,
  end,
  viewportWidth,
  moved = false,
}: {
  start: GesturePoint;
  end: GesturePoint;
  viewportWidth: number;
  moved?: boolean;
}): GestureAction {
  if (moved || Math.hypot(end.x - start.x, end.y - start.y) > 10) return "move";
  return end.x < viewportWidth / 2 ? "previous" : "next";
}
