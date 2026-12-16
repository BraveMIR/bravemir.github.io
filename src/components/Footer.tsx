"use client";

import { ArrowUp } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/lib/site.config";

export function Footer() {
  const { t, locale } = useLocale();
  // Uses the running Lenis instance when there is one; otherwise window.scrollTo
  // (instant under reduced motion). Safe outside the provider too.
  const { scrollToHash } = useSmoothScroll();

  const rows: { label: string; value: string }[] = [
    { label: t.footer.ceoLabel, value: site.ceo[locale] },
  ];
  if (site.businessRegistrationNumber) {
    rows.push({ label: t.footer.regLabel, value: site.businessRegistrationNumber });
  }
  if (site.headOffice) {
    rows.push({ label: t.footer.officeLabel, value: site.headOffice[locale] });
  }

  return (
    <footer id="site-footer" className="gutter bg-ink pt-16 pb-10 text-paper md:pt-20 md:pb-12">
      {/* Same 12-column grid as the sections: legal names in cols 1-3, company facts from col 4. */}
      <div className="grid grid-cols-1 gap-y-6 text-sm md:grid-cols-12 md:gap-x-8">
        <div className="leading-[1.7] text-paper/85 md:col-span-3">
          <p>{site.legalNameEn}</p>
          <p lang="ko">{site.legalNameKo}</p>
        </div>
        {/* Only filled-in facts render: registration number and head office stay hidden while null. */}
        <dl className="grid grid-cols-[max-content_1fr] content-start gap-x-6 gap-y-2 leading-[1.7] md:col-span-9">
          {rows.map((r) => (
            <div key={r.label} className="contents">
              <dt className="text-mist">{r.label}</dt>
              <dd className="text-paper/85">{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line-dark pt-8 md:mt-16">
        <p className="text-xs text-mist">{t.footer.rights}</p>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToHash("#top");
          }}
          className="-my-2 inline-flex items-center gap-2 py-2 text-xs text-mist transition-colors duration-300 hover:text-paper"
        >
          <ArrowUp aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
          {t.footer.top}
        </a>
      </div>
    </footer>
  );
}
