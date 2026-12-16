"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { motion, useInView, useMotionTemplate, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { FadeIn, Reveal } from "@/components/Reveal";
import { site } from "@/lib/site.config";

const PHOTO = {
  src1200: "/images/contact-1200.jpg",
  src2400: "/images/contact-2400.jpg",
  width: 2400,
  height: 1596,
};

const MARQUEE_TEXT = "Beyond the Ordinary.";
const MARQUEE_REPEAT = 4;

const RM_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeRM(cb: () => void) {
  const mq = window.matchMedia(RM_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeRM,
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

/* Compositor-only marquee: one CSS transform animation over two identical halves.
   Paused while off screen and disabled entirely under reduced motion. */
const MARQUEE_CSS = `
@keyframes bravemir-marquee { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
.bravemir-marquee { animation: bravemir-marquee 60s linear infinite; animation-play-state: paused; }
.bravemir-marquee[data-running="true"] { animation-play-state: running; }
@media (prefers-reduced-motion: reduce) { .bravemir-marquee { animation: none; } }
`;

function Marquee({ drift }: { drift?: MotionValue<string> }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "20% 0px 20% 0px" });

  const half = (
    <span className="flex shrink-0 items-center">
      {Array.from({ length: MARQUEE_REPEAT }, (_, i) => (
        <span key={i} className="shrink-0 pr-[0.5em]">
          {MARQUEE_TEXT}
        </span>
      ))}
    </span>
  );

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none overflow-hidden select-none">
      <style href="bravemir-marquee" precedence="default">
        {MARQUEE_CSS}
      </style>
      <motion.div style={drift ? { x: drift } : undefined}>
        <div
          data-running={inView ? "true" : "false"}
          className="bravemir-marquee flex w-max font-wide text-[clamp(4.5rem,14vw,10.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] whitespace-nowrap text-transparent"
          style={{ WebkitTextStroke: "1.5px rgb(255 255 255 / 0.5)" }}
        >
          {half}
          {half}
        </div>
      </motion.div>
    </div>
  );
}

export function Contact() {
  const { t, locale } = useLocale();
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // Parallax: the photo drifts slower than the page; the marquee band drifts sideways a touch.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  // The photo sits a little low, so the moon's reflection band runs below the marquee, behind the
  // lead, and the marquee crosses only the dark sky.
  const photoY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const drift = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);

  // Hand-over from Values: the navy sheet rises over Values' held stage (it overlaps Values' last
  // 100svh) and its sides open to full bleed, the same device as About and Values.
  const { scrollYProgress: riseRaw } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const rise = useSpring(riseRaw, { stiffness: 260, damping: 40, mass: 0.3, restDelta: 0.0005 });
  const sheetX = useTransform(rise, [0, 0.9], [7, 0]);
  const sheetClip = useMotionTemplate`inset(0% ${sheetX}% 0% ${sheetX}%)`;

  const emailRef = useRef<HTMLSpanElement>(null);

  const flagCopied = () => {
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const copy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(site.email);
      flagCopied();
    } catch {
      // No Clipboard API (non-secure origin) or permission denied: select the address so it can
      // be copied by hand, and try the legacy command once.
      setCopied(false);
      const el = emailRef.current;
      if (!el) return;
      window.getSelection()?.selectAllChildren(el);
      try {
        if (document.execCommand("copy")) flagCopied();
      } catch {
        // Leave the selection in place.
      }
    }
  };

  const bodyLeading = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";
  const [user, domain] = site.email.split("@");

  return (
    <motion.section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate z-10 -mt-[100svh] min-h-svh overflow-hidden bg-abyss text-paper motion-reduce:mt-0 motion-reduce:[clip-path:none]!"
      style={{ clipPath: sheetClip }}
    >
      {/* Photo layer: the shared treatment at a low exposure for legibility. Decorative, so empty alt. */}
      <div aria-hidden="true" className="photo-tone absolute inset-0 -z-10 bg-abyss">
        <motion.div
          className="absolute inset-x-0 top-[6%] -bottom-[12%] motion-reduce:transform-none!"
          style={reduce ? undefined : { y: photoY }}
        >
          {/* Static export: plain img with srcSet (next/image optimisation is unavailable). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={PHOTO.src1200}
            srcSet={`${PHOTO.src1200} 1200w, ${PHOTO.src2400} 2400w`}
            sizes="100vw"
            width={PHOTO.width}
            height={PHOTO.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="photo-tone-img size-full object-cover object-[center_top]"
            style={{ "--exposure": 0.62 } as CSSProperties}
          />
        </motion.div>
        {/* Legibility scrim (the one permitted gradient), bottom half only. */}
        <div className="absolute inset-x-0 bottom-0 z-20 h-1/2 bg-linear-to-t from-abyss/90 to-transparent" />
      </div>

      <div className="pt-24 md:pt-32 lg:pt-40">
        <Marquee drift={reduce ? undefined : drift} />
      </div>

      <div className="gutter pt-16 pb-28 md:pt-24 md:pb-36 lg:pt-28 lg:pb-48">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
          <h2 id="contact-heading" className="text-sm font-normal text-mist lg:col-span-3">
            {t.contact.heading}
          </h2>

          <div className="min-w-0 lg:col-span-9">
            <p
              className={`max-w-[24ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium tracking-[-0.01em] ${
                locale === "ko" ? "leading-[1.4]" : "leading-[1.18]"
              }`}
            >
              <Reveal>{t.contact.lead}</Reveal>
            </p>
            <FadeIn delay={0.2}>
              <p className={`mt-8 max-w-[60ch] text-base text-paper/70 md:text-lg ${bodyLeading}`}>
                {t.contact.note}
              </p>
            </FadeIn>

            <div className="mt-20 md:mt-28">
              <p className="text-sm text-mist">{t.contact.emailLabel}</p>
              <a
                href={`mailto:${site.email}`}
                className="group mt-4 inline-flex max-w-full items-start gap-3 outline-offset-8 md:gap-4"
              >
                <span
                  ref={emailRef}
                  className="relative min-w-0 font-wide text-[clamp(1.25rem,5vw,3.75rem)] leading-[1.1] font-medium tracking-[-0.02em] [overflow-wrap:anywhere]"
                >
                  {user}@<wbr />
                  {domain}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-px origin-left scale-x-0 bg-current transition-transform duration-700 ease-brave group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                  />
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="mt-[0.2em] size-5 shrink-0 text-mist transition-colors duration-300 group-hover:text-paper md:size-7"
                />
              </a>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex items-center gap-2 text-sm text-mist transition-colors duration-300 hover:text-paper"
                >
                  {copied ? (
                    <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  ) : (
                    <Copy aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  )}
                  <span aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
