"use client";

import { motion, useReducedMotion } from "framer-motion";
import { splitIntoWords } from "./story-utils";

export function StoryWordReveal({ text, className = "" }: { text: string; className?: string }) {
  const reducedMotion = useReducedMotion();
  return <span className={className} aria-label={text}>
    {splitIntoWords(text).map((word, index) => <motion.span
      key={`${index}-${word}`}
      aria-hidden="true"
      className={/^\s+$/u.test(word) ? "inline-block whitespace-pre" : "inline-block"}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0.12 : 0.28, delay: reducedMotion ? 0 : index * 0.045, ease: "easeOut" }}
    >{word}</motion.span>)}
  </span>;
}
