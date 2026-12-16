"use client";

import { useRef, type CSSProperties } from "react";
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import { FadeIn } from "@/components/Reveal";
import photos from "../../public/images/photos.json";

const photo = photos.find((p) => p.slot === "vision")!;

/**
 * Vision: a pinned stage. While the stage is held (250svh of scroll), the statement, set far wider
 * than the screen, travels right to left across it and past both edges.
 *
 * Reduced motion is handled in CSS (motion-reduce:...!) so it is correct before hydration too:
 * no pin, no parallax, no travel; the statement wraps at a normal display size.
 */
export function Vision() {
  const { t, locale } = useLocale();
  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  const sectionRef = useRef<HTMLElement>(null);

  // Travel: 0 when the stage pins, 1 when it releases.
  const { scrollYProgress: pinProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const travel = useSpring(pinProgress, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  // The line starts with its left edge at 72vw (first word just entering) and comes to rest with the
  // full stop on the right gutter: x = 100vw - 2 * gutter - 100% (the line already starts at the
  // left gutter). It arrives at 0.85 and holds still until the stage releases.
  const k = useTransform(travel, [0, 0.85, 1], [0, 1, 1]);
  const startVw = useTransform(k, (v) => 72 * (1 - v));
  const ofSelf = useTransform(k, (v) => v * 100);
  const lineTransform = useMotionTemplate`translate3d(calc(${startVw}vw + ${k} * (100vw - 2 * clamp(1.25rem, 5vw, 5rem)) - ${ofSelf}%), 0, 0)`;

  // Background parallax across the whole pass of the section.
  const { scrollYProgress: passProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const photoY = useTransform(passProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section
      ref={sectionRef}
      id="vision"
      aria-labelledby="vision-heading"
      className="relative h-[250svh] bg-abyss text-paper motion-reduce:h-auto"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-between overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:min-h-svh">
        {/* Photo: oversized vertically so the parallax never shows an edge. */}
        <motion.div
          aria-hidden="true"
          className="photo-tone absolute inset-x-0 -inset-y-[12%] motion-reduce:transform-none!"
          style={{ y: photoY }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static export: plain img with srcSet */}
          <img
            src={photo.src1200}
            srcSet={`${photo.src1200} 1200w, ${photo.src2400} 2400w`}
            sizes="100vw"
            width={photo.width}
            height={photo.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="photo-tone-img h-full w-full object-cover"
            style={{ "--exposure": 0.85 } as CSSProperties}
          />
        </motion.div>
        {/* Legibility scrim for the copy at the bottom of the stage (bottom half only). It ends in
            solid abyss, the colour Work starts with, so the hand-over has no seam. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-abyss via-abyss/70 to-transparent"
        />

        {/* Heading first in the DOM (reading order), shown at the bottom of the stage. */}
        <div className="order-last gutter relative grid grid-cols-1 gap-y-6 pb-[max(3rem,8svh)] pt-12 lg:grid-cols-12 lg:gap-x-8 motion-reduce:pb-28 md:motion-reduce:pb-40">
          <h2 id="vision-heading" className="text-sm font-normal text-mist lg:col-span-3">
            {t.vision.heading}
          </h2>
          <FadeIn className="lg:col-span-9">
            <p className={`max-w-[36ch] text-base text-paper/80 md:text-lg ${body}`}>{t.vision.body}</p>
          </FadeIn>
        </div>
        <div className="gutter relative pt-[22svh] motion-reduce:pt-28 md:motion-reduce:pt-40">
          <p lang="en" className="m-0">
            <span className="sr-only">{t.vision.statement}</span>
            <motion.span
              aria-hidden="true"
              className="font-wide block w-max whitespace-nowrap text-[16vw] font-medium leading-[0.9] tracking-[-0.02em] motion-reduce:w-auto motion-reduce:whitespace-normal motion-reduce:text-[clamp(2.5rem,8vw,7.5rem)] motion-reduce:leading-[0.95] motion-reduce:transform-none!"
              style={{ transform: lineTransform }}
            >
              {t.vision.statement}
            </motion.span>
          </p>
        </div>
      </div>
    </section>
  );
}
