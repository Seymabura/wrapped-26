"use client";

import { MeshGradient } from "@paper-design/shaders-react";
import { useReducedMotion } from "framer-motion";
import type { BandEdge, StoryTheme } from "../../lib/theme";

// Bandın alt kenarının şekli. 400x100'lük kutuda, üst kısım dolu.
function edgePath(edge: BandEdge): string {
  if (edge === "zigzag") {
    let d = "M0 0H400V76";
    for (let x = 400; x > 0; x -= 16) d += `L${x - 8} 90L${x - 16} 76`;
    return d + "Z";
  }
  if (edge === "hill") return "M0 0H400V58C300 104 120 104 0 74Z";
  return "M0 0H400V70C350 92 300 92 250 76S150 52 100 70 30 94 0 80Z";
}

const maskFor = (edge: BandEdge) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 100' preserveAspectRatio='none'><path d='${edgePath(edge)}'/></svg>`)}")`;

export function GradientBand({ theme, height = "30%", className = "" }: { theme: StoryTheme; height?: string; className?: string }) {
  const reducedMotion = useReducedMotion();
  const mask = maskFor(theme.edge);
  return <div
    aria-hidden="true"
    className={"pointer-events-none absolute inset-x-0 z-0 " + className}
    style={{
      height,
      [theme.bandAt]: 0,
      transform: theme.bandAt === "bottom" ? "scaleY(-1)" : undefined,
      WebkitMaskImage: mask, maskImage: mask,
      WebkitMaskSize: "100% 100%", maskSize: "100% 100%",
      WebkitMaskRepeat: "no-repeat", maskRepeat: "no-repeat",
    }}
  >
    {/* Ekran görüntüsü alınırken WebGL tuvali yakalanamaz; aynı renklerde düz gradyan yedekte durur. */}
    <div className="band-fallback absolute inset-0" style={{ background: `linear-gradient(115deg, ${theme.band[0]} 0%, ${theme.band[1]} 38%, ${theme.band[2]} 70%, ${theme.band[3]} 100%)` }} />
    <MeshGradient
      colors={[...theme.band]}
      distortion={0.85}
      swirl={0.55}
      grainMixer={0.18}
      grainOverlay={0.22}
      speed={reducedMotion ? 0 : 0.35}
      style={{ position: "relative", width: "100%", height: "100%" }}
    />
  </div>;
}
