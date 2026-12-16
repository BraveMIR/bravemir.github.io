"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * The one scroll-reveal used across the page: text rises out of a clipping mask, once.
 * Use it for section statements only, not for every paragraph.
 * Reduced motion: the CSS overrides below pin the final state (before hydration too), so nothing
 * waits on an IntersectionObserver to become readable.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    // The observer sits on the (unclipped) mask, not the moving text: a multi-line statement
    // pushed fully below its own overflow-hidden mask never intersects, so it would never reveal.
    <motion.span
      className={`block overflow-hidden pb-[0.08em] ${className ?? ""}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
    >
      <motion.span
        data-reveal
        className="block motion-reduce:transform-none!"
        variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

/** Quiet fade for supporting copy under a revealed statement. */
export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      data-reveal
      className={`motion-reduce:opacity-100! ${className ?? ""}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.2, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}
