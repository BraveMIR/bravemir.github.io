"use client";

import { useRef, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * One orchestrated load sequence (seconds):
 *   0.15  horizon draws left to right (0.9s)
 *   0.55  the ascent line draws itself (2.4s)
 *   1.00  wordmark rises from its mask
 *   1.30  slogan rises
 *   1.70  sub line and scroll cue fade in
 * Transform animations are skipped for reduced-motion visitors by <MotionConfig reducedMotion="user">.
 */
const T = { horizon: 0.15, curve: 0.55, wordmark: 1.0, slogan: 1.3, quiet: 1.7 };

const noopSubscribe = () => () => {};
/** False during prerender and hydration, true afterwards: keeps the first client render identical to the HTML. */
function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/* Same clip-mask rise as <Reveal>, but tied to page load instead of scroll position,
   so the hero plays as a single sequence even when its text sits near the fold. */
function Rise({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/*
 * The ascent: a single line that lies on the horizon, dips just under it, then lifts in one
 * arc and turns back at the top, like a tail or a wing. It lives in the empty sky above the
 * wordmark; the bottom edge of each viewBox is the horizon, and "meet" scaling anchored
 * bottom-right keeps the shape undistorted while its base stays on the horizon at every size.
 */
const PATHS = {
  landscape: {
    viewBox: "0 0 1200 400",
    d: "M 0 400 C 300 400, 560 413, 760 410 C 920 407, 1010 362, 1060 272 C 1118 164, 1108 66, 1032 26 C 1002 10, 968 8, 942 16",
    stroke: 1.3,
    className: "hidden landscape:block",
  },
  tablet: {
    viewBox: "0 0 640 400",
    d: "M 0 400 C 200 400, 350 412, 460 409 C 540 406, 588 362, 604 292 C 622 210, 606 120, 556 70 C 534 48, 506 38, 480 42",
    stroke: 1.2,
    className: "hidden md:portrait:block",
  },
  portrait: {
    viewBox: "0 0 400 340",
    d: "M 0 340 C 110 340, 190 351, 250 348 C 310 345, 345 305, 360 245 C 378 170, 372 92, 330 46 C 312 28, 288 20, 266 24",
    stroke: 1.2,
    className: "block landscape:hidden md:portrait:hidden",
  },
} as const;

function Ascent({ variant, still }: { variant: keyof typeof PATHS; still: boolean }) {
  const p = PATHS[variant];
  return (
    <svg
      viewBox={p.viewBox}
      preserveAspectRatio="xMaxYMax meet"
      className={`absolute inset-0 h-full w-full overflow-visible ${p.className}`}
      fill="none"
    >
      <motion.path
        // Remount after hydration for reduced-motion visitors so the line is simply there.
        key={still ? "still" : "draw"}
        d={p.d}
        stroke="var(--color-paper)"
        strokeOpacity={0.45}
        strokeWidth={p.stroke}
        strokeLinecap="round"
        initial={still ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.4, ease: EASE, delay: T.curve }}
      />
    </svg>
  );
}

export function Hero() {
  const { t } = useLocale();
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const still = mounted && !!reduce;
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);

  return (
    <section
      ref={ref}
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-abyss text-paper"
    >
      {/* Container query: the wordmark (and the horizon gap) are sized against the content
          width itself, so they keep the same relation at every breakpoint. */}
      <div className="gutter @container flex flex-1 flex-col pb-28 pt-28 sm:pb-32 md:pt-32 lg:pb-36">
        {/* The sky: empty space above the horizon where the ascent line lives. */}
        <div aria-hidden="true" className="pointer-events-none relative min-h-24 flex-1">
          <motion.div className="absolute inset-0" style={{ y: still ? 0 : drift }}>
            <Ascent variant="landscape" still={still} />
            <Ascent variant="tablet" still={still} />
            <Ascent variant="portrait" still={still} />
          </motion.div>
          {/* The horizon (the ordinary): full-bleed, always just above the wordmark's cap height. */}
          <motion.div
            className="absolute bottom-0 left-[calc(clamp(1.25rem,5vw,5rem)*-1)] right-[calc(clamp(1.25rem,5vw,5rem)*-1)] h-px origin-left bg-paper/20"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: T.horizon }}
          />
        </div>

        <h1
          id="hero-title"
          className="mt-[4cqw] font-wide whitespace-nowrap text-[15cqw] font-medium leading-[0.85] tracking-[-0.03em]"
        >
          <Rise delay={T.wordmark} className="pb-[0.04em]">
            BRAVEMIR
          </Rise>
        </h1>

        <div className="mt-8 grid gap-6 sm:mt-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <p className="font-wide text-[clamp(1.5rem,4.2vw,3.75rem)] font-normal leading-[1.05] tracking-[-0.02em] lg:col-span-8">
            <Rise delay={T.slogan} className="pb-[0.12em]">
              {t.hero.slogan}
            </Rise>
          </p>
          <motion.p
            className="max-w-[34ch] text-base leading-[1.6] text-mist sm:text-lg lg:col-span-4 lg:pb-[0.6em] [:lang(ko)_&]:leading-[1.8]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: T.quiet }}
          >
            {t.hero.sub}
          </motion.p>
        </div>
      </div>

      {/* Scroll cue: a single thin vertical line at the bottom-left edge of the gutter. */}
      <motion.div
        className="gutter pointer-events-none absolute inset-x-0 bottom-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut", delay: T.quiet + 0.3 }}
      >
        <a
          href="#about"
          className="pointer-events-auto group -ml-3 inline-flex px-3 pb-6 pt-3 text-paper focus-visible:outline-offset-[-2px]"
        >
          <span className="sr-only">{t.hero.scroll}</span>
          <span
            aria-hidden="true"
            className="block h-14 w-px bg-paper/40 transition-colors duration-300 group-hover:bg-paper sm:h-16"
          />
        </a>
      </motion.div>
    </section>
  );
}
