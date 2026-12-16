"use client";

import { useLocale } from "@/components/LocaleProvider";
import { FadeIn, Reveal } from "@/components/Reveal";

export function About() {
  const { t, locale } = useLocale();
  const body = locale === "ko" ? "leading-[1.8]" : "leading-[1.6]";

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="gutter bg-paper py-28 text-ink md:py-36 lg:py-48"
    >
      <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <h2
          id="about-heading"
          className="text-sm font-normal text-slate lg:col-span-3"
        >
          {t.about.heading}
        </h2>

        <div className="lg:col-span-9">
          {/* Type rule: .font-wide is reserved for one-line English display moments (wordmark,
              Vision statement, value names, email). Multi-line leads, About and Contact alike,
              use regular-width Archivo / Noto Sans KR at weight 500 on the same size scale. */}
          <p
            className={`max-w-[24ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium tracking-[-0.01em] ${
              locale === "ko" ? "leading-[1.4]" : "leading-[1.18]"
            }`}
          >
            <Reveal>{t.about.lead}</Reveal>
          </p>

          <FadeIn className="mt-12 md:mt-16">
            <p className={`max-w-[38ch] text-base text-slate md:text-lg ${body}`}>
              {t.about.body}
            </p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
