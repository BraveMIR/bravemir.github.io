"use client";

import { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import type { Dict } from "@/lib/i18n";

type Item = Dict["values"]["items"][number];

/** Word size: as large as ~22vw, but shrunk so longer words still fit inside the gutters. */
function wordSize(name: string) {
  const em = (name.length * 0.74).toFixed(2);
  return `min(22vw, calc((100vw - 2 * clamp(1.25rem, 5vw, 5rem)) / ${em}))`;
}

/*
 * Both layouts are in the HTML; CSS (prefers-reduced-motion) shows exactly one of them, so the
 * exported page is already right before hydration.
 *
 * Hand-over from Work: this paper sheet rises over Work's held stage (it overlaps Work's last
 * 100svh) and its sides open from an inset panel to full bleed, the same device as About.
 */
export function Values() {
  const { t } = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const rise = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  const sheetX = useTransform(rise, [0, 0.9], [7, 0]);
  const clipPath = useMotionTemplate`inset(0% ${sheetX}% 0% ${sheetX}%)`;

  return (
    <motion.section
      ref={sectionRef}
      id="values"
      aria-label={t.values.heading}
      className="relative z-10 -mt-[100svh] bg-paper text-ink motion-reduce:mt-0 motion-reduce:[clip-path:none]!"
      style={{ clipPath }}
    >
      <ValuesPinned />
      <ValuesStatic />
    </motion.section>
  );
}

/* ---------- Scroll-driven stage ---------- */

function ValuesPinned() {
  const { t, locale } = useLocale();
  const trackRef = useRef<HTMLDivElement>(null);
  const items = t.values.items;

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  // Each word holds the stage for a while, then hands over: 0 -> 1 -> 2 with dwell plateaus.
  const active = useTransform(progress, [0, 0.12, 0.38, 0.62, 0.88, 1], [0, 0, 1, 1, 2, 2]);

  return (
    // 240svh of word stage, then a 100svh hold while Contact rises over it.
    <div className="relative h-[340svh] motion-reduce:hidden">
      <div ref={trackRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[240svh]" />
      <div className="sticky top-0 h-svh overflow-hidden">
          <h2
            id="values-heading"
            className="gutter absolute inset-x-0 top-0 z-10 pt-24 text-sm font-normal text-slate md:pt-28"
          >
            {t.values.heading}
          </h2>

          <ul className="absolute inset-0">
            {items.map((item, i) => (
              <ValueSlide key={item.name} item={item} index={i} active={active} locale={locale} />
            ))}
          </ul>

          {/* Hairline progress along the bottom edge of the stage. */}
          <div aria-hidden="true" className="gutter absolute inset-x-0 bottom-0 pb-8 md:pb-10">
            <div className="relative h-px bg-line-light">
              <motion.div
                className="absolute inset-0 origin-left bg-ink"
                style={{ scaleX: progress }}
              />
            </div>
          </div>
      </div>
    </div>
  );
}

function ValueSlide({
  item,
  index,
  active,
  locale,
}: {
  item: Item;
  index: number;
  active: MotionValue<number>;
  locale: string;
}) {
  // Signed distance from the active slot: <0 waiting on the right, 0 on stage, >0 leaving left.
  const d = useTransform(active, (v) => v - index);

  // Mask wipe, as in Reveal: the word rises into its mask, holds, then leaves upward. The previous
  // word is fully gone (d = 0.5) before the next one starts to rise (d = -0.5), so only one solid
  // word is ever on stage; no cross-fade.
  const opacity = useTransform(d, [-0.52, -0.5, 0.5, 0.52], [0, 1, 1, 0]);
  const y = useTransform(d, [-0.5, 0, 0.5], ["105%", "0%", "-105%"]);
  const descOpacity = useTransform(d, [-0.35, -0.06, 0.06, 0.35], [0, 1, 1, 0]);
  const descY = useTransform(d, [-0.5, 0, 0.5], [28, 0, -28]);

  const descLeading = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <motion.li className="gutter absolute inset-0 flex flex-col justify-center" style={{ opacity }}>
      <h3
        lang="en"
        className="overflow-hidden pb-[0.14em] font-wide font-semibold leading-[0.86] tracking-[-0.04em] whitespace-nowrap"
        style={{ fontSize: wordSize(item.name) }}
      >
        <motion.span className="block" style={{ y }}>
          {item.name}
        </motion.span>
      </h3>
      <motion.div
        className="mt-6 flex items-baseline gap-5 md:mt-10 md:gap-8"
        style={{ opacity: descOpacity, y: descY }}
      >
        <span aria-hidden="true" className="font-wide text-sm text-mist tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
        <p className={`max-w-[38ch] text-base text-slate md:text-xl ${descLeading}`}>{item.desc}</p>
      </motion.div>
    </motion.li>
  );
}

/* ---------- Reduced motion: static stacked rows (v1 layout) ---------- */

function ValuesStatic() {
  const { t, locale } = useLocale();
  const descLeading = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <div className="gutter hidden py-24 md:py-36 lg:py-48 motion-reduce:block">
      <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
        <h2
          id="values-heading-static"
          className="text-sm font-normal text-slate lg:col-span-3 lg:border-t lg:border-line-light lg:pt-12"
        >
          {t.values.heading}
        </h2>
        <ul className="border-b border-line-light lg:col-span-9">
          {t.values.items.map((item) => (
            <li key={item.name} className="border-t border-line-light py-8 md:py-10 lg:py-12">
              <h3
                lang="en"
                className="font-wide font-semibold leading-[0.9] tracking-[-0.04em] whitespace-nowrap"
                style={{ fontSize: "clamp(2.75rem, 8vw, 8.5rem)" }}
              >
                {item.name}
              </h3>
              <p className={`mt-5 max-w-[38ch] text-base text-slate md:mt-6 md:text-lg ${descLeading}`}>
                {item.desc}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
