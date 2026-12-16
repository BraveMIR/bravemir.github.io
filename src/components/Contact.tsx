"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { FadeIn, Reveal } from "@/components/Reveal";
import { site } from "@/lib/site.config";

export function Contact() {
  const { t, locale } = useLocale();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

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

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="gutter bg-navy py-28 text-paper md:py-36 lg:py-48"
    >
      <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <h2 id="contact-heading" className="text-sm font-normal text-mist lg:col-span-3">
          {t.contact.heading}
        </h2>

        <div className="lg:col-span-9">
          <p
            className={`max-w-[24ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-medium tracking-[-0.01em] ${
              locale === "ko" ? "leading-[1.4]" : "leading-[1.18]"
            }`}
          >
            <Reveal>{t.contact.lead}</Reveal>
          </p>
          <FadeIn delay={0.2}>
            <p className={`mt-8 max-w-[60ch] text-base text-mist md:text-lg ${bodyLeading}`}>
              {t.contact.note}
            </p>
          </FadeIn>

          <div className="mt-20 md:mt-28">
            <p className="text-sm text-mist">{t.contact.emailLabel}</p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-4 inline-flex max-w-full items-start gap-3 outline-offset-8 md:gap-4"
            >
              <span ref={emailRef} className="relative min-w-0 font-wide text-[clamp(1.25rem,5vw,3.75rem)] leading-[1.1] font-medium tracking-[-0.02em] [overflow-wrap:anywhere]">
                {site.email.split("@")[0]}@<wbr />
                {site.email.split("@")[1]}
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
    </section>
  );
}
