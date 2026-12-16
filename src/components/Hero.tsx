"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type Ref } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import { useIntroPlayed } from "@/components/Intro";

const EASE = [0.22, 1, 0.36, 1] as const;
const WORD = "BRAVEMIR";

/*
 * Load sequence (seconds after the intro hands over):
 *   0.00  photo settles from 1.15 to 1.0 (2.4s)
 *   0.20  wordmark letters rise one by one (0.07s stagger). Skipped when the intro played: its
 *         letters sat exactly here, so the curtain lift is a match cut onto letters already in place.
 *   1.20  slogan rises (0.35 after an intro)
 *   1.60  sub line fades in, then the scroll cue (0.7 after an intro)
 */
const T = { letters: 0.2, stagger: 0.07, slogan: 1.2, quiet: 1.6 };
const T_AFTER_INTRO = { slogan: 0.35, quiet: 0.7 };

/* If no intro ever reports back (no intro on the page, or it failed), start anyway. */
const INTRO_FALLBACK_MS = 3500;

const PHOTO = {
  src1200: "/images/hero-1200.jpg",
  src2400: "/images/hero-2400.jpg",
  width: 2400,
  height: 1602,
  alt: {
    ko: "바람에 눈보라가 흩날리는 설산 능선",
    en: "Snow blowing off a wind-swept mountain ridge",
  },
} as const;

/* Shared photo treatment (globals.css .photo-tone-img): only the exposure is the hero's own. */
const EXPOSURE = 0.8;
const LETTER_FILTER = `grayscale(1) contrast(1.06) brightness(${EXPOSURE})`;

/* Fly-through: the wordmark grows until the camera passes through the open space under the
   crossbar of the first "A" (letter index 2) and out into the photo. */
const FLY_LETTER = 2;
const FLY_X = 0.5;
const FLY_Y = 0.8; // fraction of the letter box height: just under the crossbar, between the legs
const FLY_MAX = 22;

const noopSubscribe = () => () => {};
/** False during prerender and hydration, true afterwards: keeps the first client render identical to the HTML. */
function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** True once the page intro is over ("bravemir:intro-done" or window.__bravemirIntroDone). */
function useIntroDone(skip: boolean) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done) return;
    const start = () => setDone(true);
    const flagged = skip || (window as Window & { __bravemirIntroDone?: boolean }).__bravemirIntroDone === true;
    const timer = window.setTimeout(start, flagged ? 0 : INTRO_FALLBACK_MS);
    window.addEventListener("bravemir:intro-done", start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("bravemir:intro-done", start);
    };
  }, [done, skip]);
  return done;
}

/* Clip-mask rise tied to the load sequence rather than to scroll position. */
function Rise({ children, show, delay, className }: { children: ReactNode; show: boolean; delay: number; className?: string }) {
  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span
        data-reveal
        className="block motion-reduce:transform-none!"
        initial={{ y: "105%" }}
        animate={{ y: show ? "0%" : "105%" }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/*
 * The wordmark layout, rendered in identical boxes: as the white h1, as the photo seen through the
 * letters (and its two cast layers), and as the intro curtain's wordmark. All use the same
 * per-letter spans, so glyph positions match exactly and hand-overs never shift.
 */
function WordmarkLetters({
  show,
  animated,
  letterRef,
}: {
  show: boolean;
  animated: boolean;
  letterRef?: Ref<HTMLSpanElement>;
}) {
  return (
    <span aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
      {WORD.split("").map((ch, i) =>
        animated ? (
          <motion.span
            key={i}
            ref={i === FLY_LETTER ? letterRef : undefined}
            data-reveal
            data-hero-letter
            className="inline-block motion-reduce:transform-none!"
            initial={{ y: "110%" }}
            animate={{ y: show ? "0%" : "110%" }}
            transition={{ duration: 1.2, ease: EASE, delay: T.letters + i * T.stagger }}
          >
            {ch}
          </motion.span>
        ) : (
          <span key={i} ref={i === FLY_LETTER ? letterRef : undefined} className="inline-block">
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

/* Width-filling, as in v1: sized in container-query units against the gutter's content width. */
export const WORDMARK_TYPE = "font-wide whitespace-nowrap text-[15cqw] font-medium leading-[0.85] tracking-[-0.03em]";

/*
 * Where the wordmark sits. Small screens: anchored just above the slogan block, so mark, slogan and
 * sub line read as one group in the lower half. From sm: a little above centre.
 */
export function WordmarkFrame({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`absolute inset-0 flex items-end pb-[max(17.5rem,36svh)] sm:items-center sm:pb-0 ${className ?? ""}`}
      style={style}
    >
      <div className="gutter @container w-full sm:mb-[18svh]">{children}</div>
    </div>
  );
}

function useHeroScroll(fly: MotionValue<number>, whole: MotionValue<number>) {
  return {
    // Photo: keeps pushing in under the letters.
    photoScale: useTransform(fly, [0, 1], [1, 1.2]),
    // The surroundings dim (never to black), then open up again once we are through the letter.
    darken: useTransform(fly, [0.05, 0.4, 0.75, 1], [0, 0.55, 0.55, 0.15]),
    // Wordmark: a gentle push, then an exponential fly-through (constant perceived speed).
    wordScale: useTransform(fly, (p) =>
      p < 0.3 ? 1 + p * 0.4 : 1.12 * Math.pow(FLY_MAX / 1.12, Math.min(1, (p - 0.3) / 0.7)),
    ),
    // White letters hand over to the photo inside the letters, which clears once we are through.
    whiteOpacity: useTransform(fly, [0.12, 0.4], [1, 0]),
    photoTextOpacity: useTransform(fly, [0.12, 0.4, 0.85, 1], [0, 1, 1, 0]),
    // Slogan drifts up and away; the scroll cue leaves first.
    sloganY: useTransform(fly, [0, 0.4], [0, -72]),
    sloganOpacity: useTransform(fly, [0, 0.3], [1, 0]),
    cueOpacity: useTransform(fly, [0, 0.08], [1, 0]),
    // While About rises over the held stage, the stage recedes a little.
    recede: useTransform(whole, [0.44, 1], [0, 0.6]),
  };
}

export function Hero() {
  const { t, locale } = useLocale();
  const reduce = useReducedMotion();
  const mounted = useMounted();
  const played = useIntroPlayed();
  const still = mounted && !!reduce;
  const ready = useIntroDone(still);
  const sectionRef = useRef<HTMLElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLSpanElement>(null);

  // Fly-through runs while the stage is pinned and before About starts to rise over it.
  const { scrollYProgress: flyRaw } = useScroll({ target: flyRef, offset: ["start start", "end end"] });
  const fly = useSpring(flyRaw, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  const { scrollYProgress: whole } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const s = useHeroScroll(fly, whole);
  const scroll = !still;
  const timing = played ? T_AFTER_INTRO : T;

  // Scale about one point inside the first "A". Offsets are layout values, so transforms in flight
  // (the scale itself, the letter rise) never skew the measurement.
  useEffect(() => {
    const layer = scaleRef.current;
    const letter = letterRef.current;
    if (!layer || !letter) return;
    const measure = () => {
      let x = letter.offsetWidth * FLY_X;
      let y = letter.offsetHeight * FLY_Y;
      let el: HTMLElement | null = letter;
      while (el && el !== layer) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      layer.style.transformOrigin = `${x}px ${y}px`;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(layer);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [scroll, played]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[280svh] bg-abyss text-paper motion-reduce:h-svh"
    >
      {/* Fly-through track: 80svh of pinned scroll. The remaining 100svh hold the stage while About rises. */}
      <div ref={flyRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[180svh] motion-reduce:h-svh" />

      <div className="sticky top-0 isolate h-svh overflow-hidden">
        {/* Full-bleed photo. Outer layer settles on load, inner layer follows scroll. */}
        <div className="photo-tone absolute inset-0">
          <motion.div
            className="absolute inset-0 motion-reduce:transform-none!"
            initial={{ scale: 1.15 }}
            animate={{ scale: ready ? 1 : 1.15 }}
            transition={{ duration: 2.4, ease: EASE }}
          >
            <motion.div
              className="absolute inset-0 will-change-transform"
              style={scroll ? { scale: s.photoScale } : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain img with srcSet */}
              <img
                src={PHOTO.src1200}
                srcSet={`${PHOTO.src1200} 1200w, ${PHOTO.src2400} 2400w`}
                sizes="100vw"
                width={PHOTO.width}
                height={PHOTO.height}
                alt={PHOTO.alt[locale]}
                fetchPriority="high"
                decoding="async"
                className="photo-tone-img absolute inset-0 h-full w-full object-cover object-[60%_50%] sm:object-center"
                style={{ "--exposure": EXPOSURE } as CSSProperties}
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll: the surroundings dim while the letters carry the photo. */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-abyss motion-reduce:hidden"
          style={{ opacity: scroll ? s.darken : 0 }}
        />

        {/* Legibility scrim for the slogan (the one permitted gradient), bottom half only. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-abyss/90 to-transparent"
        />

        {/* Wordmark. Every copy shares one scaling layer so they stay registered. */}
        <motion.div
          ref={scaleRef}
          className="absolute inset-0 motion-reduce:transform-none!"
          style={scroll ? { scale: s.wordScale } : undefined}
        >
          {/* The photo seen through the letters, with the same treatment as the photo itself: the
              filtered photo-text, then the navy cast and abyss multiply as identical text layers. */}
          {scroll && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-0 isolate motion-reduce:hidden"
              style={{ opacity: s.photoTextOpacity }}
            >
              <div className="absolute inset-0" style={{ filter: LETTER_FILTER }}>
                <WordmarkFrame
                  className="hero-letter-photo text-transparent"
                  style={{ WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}
                >
                  <div className={WORDMARK_TYPE}>
                    <WordmarkLetters show animated={false} />
                  </div>
                </WordmarkFrame>
              </div>
              <WordmarkFrame className="text-navy mix-blend-color">
                <div className={WORDMARK_TYPE}>
                  <WordmarkLetters show animated={false} />
                </div>
              </WordmarkFrame>
              <WordmarkFrame className="text-abyss/22 mix-blend-multiply">
                <div className={WORDMARK_TYPE}>
                  <WordmarkLetters show animated={false} />
                </div>
              </WordmarkFrame>
            </motion.div>
          )}

          <motion.div className="absolute inset-0" style={scroll ? { opacity: s.whiteOpacity } : undefined}>
            <WordmarkFrame>
              <h1 id="hero-title" className={WORDMARK_TYPE}>
                <span className="sr-only">{WORD}</span>
                <WordmarkLetters show={ready} animated={!still && !played} letterRef={letterRef} />
              </h1>
            </WordmarkFrame>
          </motion.div>
        </motion.div>

        {/* Slogan and sub line, on the shared 12-column grid. */}
        <motion.div
          className="gutter absolute inset-x-0 bottom-0 pb-28 sm:pb-32 lg:pb-36"
          style={scroll ? { y: s.sloganY, opacity: s.sloganOpacity } : undefined}
        >
          <div className="grid gap-5 sm:gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-8">
            <p className="font-wide text-[clamp(1.5rem,4.2vw,3.75rem)] font-normal leading-[1.05] tracking-[-0.02em] lg:col-span-8">
              {still ? (
                <span className="block pb-[0.12em]">{t.hero.slogan}</span>
              ) : (
                <Rise show={ready} delay={timing.slogan} className="pb-[0.12em]">
                  {t.hero.slogan}
                </Rise>
              )}
            </p>
            <motion.p
              data-reveal
              className="max-w-[34ch] text-base leading-[1.6] text-paper/75 sm:text-lg lg:col-span-4 lg:pb-[0.6em] [:lang(ko)_&]:leading-[1.8] motion-reduce:opacity-100! motion-reduce:transform-none!"
              initial={{ opacity: 0, y: 12 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 1.2, ease: EASE, delay: timing.quiet }}
            >
              {t.hero.sub}
            </motion.p>
          </div>
        </motion.div>

        {/* Scroll cue: a single thin vertical line at the bottom-left edge of the gutter. */}
        <motion.div
          className="gutter pointer-events-none absolute inset-x-0 bottom-0"
          style={scroll ? { opacity: s.cueOpacity } : undefined}
        >
          <motion.div
            data-reveal
            className="motion-reduce:opacity-100!"
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 1.2, ease: "easeOut", delay: timing.quiet + 0.3 }}
          >
            <a
              href="#about"
              className="pointer-events-auto group -ml-3 inline-flex px-3 pb-6 pt-3 text-paper focus-visible:outline-offset-[-2px]"
            >
              <span className="sr-only">{t.hero.scroll}</span>
              <span
                aria-hidden="true"
                className="block h-14 w-px bg-paper/45 transition-colors duration-300 group-hover:bg-paper sm:h-16"
              />
            </a>
          </motion.div>
        </motion.div>

        {/* Held stage: recedes under the About sheet as it rises. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-abyss motion-reduce:hidden"
          style={{ opacity: scroll ? s.recede : 0 }}
        />
      </div>
    </section>
  );
}
