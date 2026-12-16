"use client";

import { useRef } from "react";
import {
  motion,
  type MotionStyle,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import { FadeIn, Reveal } from "@/components/Reveal";
import photos from "../../public/images/photos.json";

const photo = photos.find((p) => p.slot === "about")!;

export function About() {
  const { t, locale } = useLocale();
  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  // Reduced motion is handled in CSS (motion-reduce:...!) so the static frame is right even before
  // hydration: no overlap, no clip, no scale, the full photo at rest.

  // Hand-over from the hero: this paper sheet rises over the held hero stage (it overlaps the
  // hero's last 100svh) and its sides open from an inset panel to full bleed as it arrives.
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress: riseRaw } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const rise = useSpring(riseRaw, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  const sheetX = useTransform(rise, [0, 0.9], [7, 0]);
  const sheetClip = useMotionTemplate`inset(0% ${sheetX}% 0% ${sheetX}%)`;

  // Photo moment: an inset frame that opens to full bleed as it scrolls into place, fully open
  // while the frame is still entering. 0 = frame top meets the viewport bottom, 1 = frame bottom does.
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  const insetY = useTransform(progress, [0, 0.8], [12, 0]);
  const insetX = useTransform(progress, [0, 0.8], [18, 0]);
  const clipPath = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round 0)`;
  const scale = useTransform(progress, [0, 0.8, 1], [1.2, 1.02, 1]);

  return (
    <motion.section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 -mt-[100svh] overflow-x-clip bg-paper text-ink motion-reduce:mt-0 motion-reduce:[clip-path:none]!"
      style={{ clipPath: sheetClip }}
    >
      <div className="gutter grid grid-cols-1 gap-y-10 pt-28 md:pt-36 lg:grid-cols-12 lg:gap-x-8 lg:pt-48">
        <h2 id="about-heading" className="text-sm font-normal text-slate lg:col-span-3">
          {t.about.heading}
        </h2>

        <div className="lg:col-span-9">
          {/* Type rule: .font-wide is reserved for one-line English display moments. Multi-line
              leads use regular-width Archivo / Noto Sans KR at weight 500. */}
          <p
            className={`max-w-[24ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium tracking-[-0.01em] ${
              locale === "ko" ? "leading-[1.4]" : "leading-[1.18]"
            }`}
          >
            <Reveal>{t.about.lead}</Reveal>
          </p>

          <FadeIn className="mt-12 md:mt-16">
            <p className={`max-w-[38ch] text-base text-slate md:text-lg ${body}`}>{t.about.body}</p>
          </FadeIn>
        </div>
      </div>

      <div ref={frameRef} className="relative mt-20 h-[70svh] md:mt-28 md:h-[85svh] lg:mt-36 lg:h-[100svh]">
        <motion.div
          className="photo-tone absolute inset-0 motion-reduce:[clip-path:none]!"
          style={{ clipPath }}
        >
          <motion.img
            src={photo.src1200}
            srcSet={`${photo.src1200} 1200w, ${photo.src2400} 2400w`}
            sizes="100vw"
            width={photo.width}
            height={photo.height}
            alt={photo.alt[locale]}
            loading="lazy"
            decoding="async"
            className="photo-tone-img h-full w-full object-cover object-[center_72%] motion-reduce:transform-none!"
            style={{ scale, "--exposure": 0.78 } as MotionStyle}
          />
        </motion.div>
      </div>
    </motion.section>
  );
}
