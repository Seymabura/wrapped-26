import { StoryWordReveal } from "./StoryWordReveal";
import type { StoryScreen } from "./types";

export const openingStoryScreens: StoryScreen[] = [
  {
    id: "opening",
    theme: "cobalt",
    render: () => <div className="max-w-[11ch]">
      <p className="display-type text-sm font-bold">Wrapped&apos;26</p>
      <h1 className="display-type mt-5 text-[clamp(3rem,12vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.07em]"><StoryWordReveal text="2026'yı paketledik." /></h1>
      <p className="mt-6 text-xl leading-8"><StoryWordReveal text="Hazırsan açıyoruz." /></p>
    </div>,
  },
];
