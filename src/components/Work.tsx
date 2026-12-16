"use client";

import { useRef, useState, type CSSProperties } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import type { Locale } from "@/lib/i18n";

/*
 * The four work-1..work-4 entries of public/images/photos.json, each with its own exposure for the
 * shared treatment (globals.css .photo-tone) so the four sit at one average tone.
 * work-4 is framed on the upper part of its frame (zoom from the top edge): layered ridgelines over
 * the sea of mist, with the bridge pylon in the lower half kept out of frame. Its alt describes what
 * is actually shown.
 */
const PHOTOS = [
  {
    src1200: "/images/work-1-1200.jpg",
    src2400: "/images/work-1-2400.jpg",
    width: 2400,
    height: 1600,
    alt: { ko: "빛이 반사되어 일렁이는 수면", en: "Light rippling across the surface of water" },
    exposure: 0.68,
    contrast: 1,
    zoom: 1,
    origin: "50% 50%",
  },
  {
    src1200: "/images/work-2-1200.jpg",
    src2400: "/images/work-2-2400.jpg",
    width: 2400,
    height: 1800,
    alt: { ko: "봉우리와 봉우리를 잇는 능선", en: "Ridgelines linking peak to peak" },
    exposure: 0.82,
    contrast: 1,
    zoom: 1,
    origin: "50% 50%",
  },
  {
    src1200: "/images/work-3-1200.jpg",
    src2400: "/images/work-3-2400.jpg",
    width: 2400,
    height: 1387,
    alt: { ko: "바람이 새긴 모래 언덕의 물결", en: "Wind-carved ripples across a sand dune" },
    exposure: 1.15,
    contrast: 0.95,
    zoom: 1,
    origin: "50% 50%",
  },
  {
    src1200: "/images/work-4-1200.jpg",
    src2400: "/images/work-4-2400.jpg",
    width: 2400,
    height: 1800,
    alt: { ko: "안개 바다 위로 겹겹이 이어진 산 능선", en: "Layered ridgelines above a sea of mist" },
    exposure: 0.8,
    contrast: 1.15,
    zoom: 1.75,
    origin: "50% 0%",
  },
] as const;

type Photo = (typeof PHOTOS)[number];

const COUNT = PHOTOS.length;
const EASE = [0.22, 1, 0.36, 1] as const;
/* Half-width of the scroll window (as a fraction of total progress) in which one photo wipes over the last. */
const WIPE = 0.05;

function srcSetOf(p: Photo) {
  return `${p.src1200} 1200w, ${p.src2400} 2400w`;
}

function toneStyle(p: Photo) {
  return { "--exposure": p.exposure, "--contrast": p.contrast } as CSSProperties;
}

/* One photo in the pinned frame. Photo 0 is the base; each later photo wipes up from the bottom
   as scroll crosses its quarter boundary. Each keeps settling (push-in to rest) and drifting for its
   whole stay, so no two moments of the stage look the same. Hidden (not painted) while it is either
   still waiting below or fully covered by the next one, so at most two photo layers are live. */
function StagePhoto({ index, progress, locale }: { index: number; progress: MotionValue<number>; locale: Locale }) {
  const photo = PHOTOS[index];
  const b = index / COUNT;
  const start = index === 0 ? 0 : b - WIPE;
  const end = index === 0 ? 0.001 : b + WIPE;
  const leave = index === COUNT - 1 ? 2 : (index + 1) / COUNT + WIPE;

  const inset = useTransform(progress, [start, end], index === 0 ? [0, 0] : [100, 0]);
  const clipPath = useMotionTemplate`inset(${inset}% 0% 0% 0%)`;
  const scale = useTransform(progress, [start, Math.min(1, leave)], [1.16 * photo.zoom, photo.zoom]);
  const y = useTransform(progress, [start, Math.min(1, leave)], ["3%", "-3%"]);
  const visibility = useTransform(progress, (p) =>
    (index > 0 && p < start) || p > leave ? "hidden" : "visible",
  );

  return (
    <motion.div className="absolute inset-0" style={{ clipPath, zIndex: index, visibility }}>
      <motion.img
        src={photo.src1200}
        srcSet={srcSetOf(photo)}
        sizes="(min-width: 1024px) 58vw, 100vw"
        width={photo.width}
        height={photo.height}
        alt={photo.alt[locale]}
        decoding="async"
        loading="lazy"
        className="photo-tone-img absolute inset-[-4%] h-[108%] w-[108%] max-w-none object-cover"
        style={{ scale, y, transformOrigin: photo.origin, ...toneStyle(photo) } as MotionStyle}
      />
    </motion.div>
  );
}

/*
 * Pinned stage: 100svh + 65svh per area of scroll, then a 100svh hold while Values rises over it.
 * Reduced motion: the stacked list below is shown instead (switched in CSS, so the exported HTML
 * is already right before hydration) and the section takes its natural height.
 */
function PinnedWork() {
  const { t, locale } = useLocale();
  const items = t.work.items;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });

  // Text follows the same smoothed value as the wipe and switches at the wipe's midpoint.
  useMotionValueEvent(smooth, "change", (p) => {
    const next = Math.min(COUNT - 1, Math.max(0, Math.floor(p * COUNT)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <div className="h-[460svh] motion-reduce:hidden">
      <div ref={trackRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[360svh]" />
      <div className="gutter sticky top-0 flex h-svh flex-col justify-center gap-6 overflow-hidden pt-20 pb-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-8 lg:py-24">
        {/* Photo frame: on top for small screens, right columns on large ones. */}
        <div className="relative w-full shrink-0 lg:order-2 lg:col-span-7 lg:col-start-6">
          <div className="photo-tone h-[45svh] w-full lg:h-[72svh]">
            {PHOTOS.map((_, i) => (
              <StagePhoto key={i} index={i} progress={smooth} locale={locale} />
            ))}
          </div>
          <p aria-hidden className="mt-3 text-right text-sm tabular-nums text-mist">
            {String(active + 1).padStart(2, "0")} / {String(COUNT).padStart(2, "0")}
          </p>
        </div>

        {/* Text column: label, names and description share one left edge. */}
        <div className="flex min-w-0 flex-col lg:order-1 lg:col-span-5">
          <h2 id="work-heading" className="text-sm font-normal text-mist">
            {t.work.heading}
          </h2>

          {/* Full list for everyone using assistive tech; shown visually from lg up. The progress
              rail hangs in the gutter, outside the text column. */}
          <div className="sr-only lg:not-sr-only lg:relative lg:mt-12">
            <div aria-hidden className="absolute inset-y-0 -left-6 hidden w-px bg-line-dark lg:block xl:-left-8">
              <motion.span className="absolute inset-0 origin-top bg-paper" style={{ scaleY: smooth }} />
            </div>
            <ul className="flex min-w-0 flex-col gap-5">
              {items.map((item, i) => (
                <li key={item.name}>
                  <h3
                    className={`font-wide whitespace-nowrap text-[clamp(1.5rem,2.2vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.01em] transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === active ? "opacity-100" : "opacity-35"
                    }`}
                  >
                    {item.name}
                  </h3>
                  <p className="sr-only">{item.desc}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Visual slot: active name (small screens only) and description crossfade in place.
              All four share one grid cell, so its height never changes while scrolling. */}
          <div aria-hidden className="mt-4 grid lg:mt-12">
            {items.map((item, i) => (
              <motion.div
                key={item.name}
                className="[grid-area:1/1]"
                initial={false}
                animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -14 : 14 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <p className="font-wide text-[clamp(1.5rem,6.5vw,3rem)] font-medium leading-[1.05] tracking-[-0.01em] lg:hidden">
                  {item.name}
                </p>
                <p className={`mt-3 max-w-[34ch] text-base text-mist md:text-lg lg:mt-0 ${body}`}>{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* Reduced motion: no pinning, no scroll effects. Every area with its photo, in reading order. */
function StaticWork() {
  const { t, locale } = useLocale();
  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <div className="gutter hidden py-28 md:py-36 motion-reduce:block">
      <h2 id="work-heading-static" className="text-sm font-normal text-mist">
        {t.work.heading}
      </h2>
      <ul className="mt-12 flex flex-col gap-20 md:mt-16 md:gap-28">
        {t.work.items.map((item, i) => {
          const photo = PHOTOS[i];
          return (
            <li key={item.name} className="grid grid-cols-1 gap-y-6 lg:grid-cols-12 lg:items-center lg:gap-x-8">
              <div className="photo-tone aspect-[3/2] w-full lg:order-2 lg:col-span-7 lg:col-start-6">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain img with srcSet */}
                <img
                  src={photo.src1200}
                  srcSet={srcSetOf(photo)}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  width={photo.width}
                  height={photo.height}
                  alt={photo.alt[locale]}
                  decoding="async"
                  loading="lazy"
                  className="photo-tone-img absolute inset-0 h-full w-full object-cover"
                  style={{ ...toneStyle(photo), transform: `scale(${photo.zoom})`, transformOrigin: photo.origin }}
                />
              </div>
              <div className="min-w-0 lg:order-1 lg:col-span-5">
                <h3 className="font-wide whitespace-nowrap text-[clamp(1.25rem,2.4vw,2.5rem)] font-medium leading-[1.05] tracking-[-0.01em]">
                  {item.name}
                </h3>
                <p className={`mt-4 max-w-[34ch] text-base text-mist md:text-lg ${body}`}>{item.desc}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Work() {
  const { t } = useLocale();
  // Both layouts are in the HTML; CSS (prefers-reduced-motion) shows exactly one of them.
  return (
    <section id="work" aria-label={t.work.heading} className="relative bg-abyss text-paper">
      <PinnedWork />
      <StaticWork />
    </section>
  );
}
