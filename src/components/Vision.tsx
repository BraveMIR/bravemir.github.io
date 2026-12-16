"use client";

import { useLocale } from "@/components/LocaleProvider";
import { FadeIn, Reveal } from "@/components/Reveal";

/** Visual line breaks for the statement. Each line rises on its own. */
const STATEMENT_LINES = ["Creating Value", "Beyond", "Boundaries."] as const;

export function Vision() {
  const { t, locale } = useLocale();
  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <section
      id="vision"
      aria-labelledby="vision-heading"
      className="gutter overflow-hidden bg-ink py-28 text-paper md:py-40 lg:py-48"
    >
      <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
        <h2
          id="vision-heading"
          className="text-sm font-normal text-mist lg:col-span-3"
        >
          {t.vision.heading}
        </h2>

        <div className="lg:col-span-9">
          <div>
            <p
              lang="en"
              className="font-wide text-[clamp(2.5rem,6.6vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.02em]"
            >
              <span className="sr-only">{t.vision.statement}</span>
              {STATEMENT_LINES.map((line, i) => (
                <span key={line} aria-hidden="true" className="block">
                  <Reveal delay={i * 0.12}>{line}</Reveal>
                </span>
              ))}
            </p>
          </div>

          <FadeIn delay={0.3} className="mt-16 md:mt-24">
            <p className={`max-w-[36ch] text-base text-paper/70 md:text-lg ${body}`}>
              {t.vision.body}
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
