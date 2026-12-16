"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import { Reveal, FadeIn } from "@/components/Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

/** True only on devices with a real hover-capable, fine pointer (desktop). */
function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

export function Values() {
  const { t, locale } = useLocale();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const interactive = fine && !reduce;
  const [active, setActive] = useState<number | null>(null);

  const items = t.values.items;
  const descLeading = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <section
      id="values"
      aria-labelledby="values-heading"
      className="gutter bg-paper py-24 text-ink md:py-36 lg:py-48"
    >
      <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
        {/* The label sits on the first rule row, in the same left column as every other section. */}
        <h2
          id="values-heading"
          className="text-sm font-normal text-slate lg:col-span-3 lg:border-t lg:border-line-light lg:pt-12"
        >
          {t.values.heading}
        </h2>

        <ul
          className="border-b border-line-light lg:col-span-9"
          onPointerLeave={() => setActive(null)}
        >
          {items.map((item, i) => {
            const isActive = interactive && active === i;
            const dimmed = interactive && active !== null && active !== i;
            return (
              <li
                key={item.name}
                className="border-t border-line-light py-8 md:py-10 lg:py-12"
                onPointerEnter={() => interactive && setActive(i)}
              >
                {/* Only the name dims on hover; the description keeps full contrast. */}
                <h3
                  lang="en"
                  className="font-wide font-semibold leading-[0.9] tracking-[-0.04em] whitespace-nowrap"
                  style={{ fontSize: "clamp(2.75rem, 8vw, 8.5rem)" }}
                >
                  <motion.span
                    className="block"
                    animate={{ x: isActive ? "1.5rem" : 0, opacity: dimmed ? 0.25 : 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                  >
                    <Reveal delay={i * 0.08}>{item.name}</Reveal>
                  </motion.span>
                </h3>
                <FadeIn delay={0.2 + i * 0.08} className="mt-5 md:mt-6">
                  <p className={`max-w-[38ch] text-base text-slate md:text-lg ${descLeading}`}>
                    {item.desc}
                  </p>
                </FadeIn>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
