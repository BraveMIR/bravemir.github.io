"use client";

import Link from "next/link";
import { Paperclip } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import type { NoticeMeta } from "@/lib/notices";

export function NoticeList({ notices }: { notices: (NoticeMeta & { displayDate: string })[] }) {
  const { t } = useLocale();

  return (
    <section aria-labelledby="notice-heading" className="gutter bg-paper pt-36 pb-28 text-ink md:pt-44 md:pb-40">
      <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-3">
          <h1 id="notice-heading" className="font-wide text-[clamp(2.25rem,5vw,3.75rem)] font-medium leading-none tracking-[-0.01em]">
            {t.notice.heading}
          </h1>
          <p className="mt-6 max-w-[28ch] text-sm leading-[1.8] text-slate">{t.notice.lead}</p>
        </div>

        <div className="lg:col-span-9">
          {notices.length === 0 ? (
            <p className="border-y border-line-light py-16 text-center text-slate">{t.notice.empty}</p>
          ) : (
            <ul className="border-t border-ink">
              {notices.map((n) => (
                <li key={n.slug} className="border-b border-line-light">
                  <Link
                    href={`/notice/${n.slug}/`}
                    lang="ko"
                    className="group grid grid-cols-1 gap-y-2 py-6 transition-colors duration-200 hover:bg-ink/[0.03] focus-visible:bg-ink/[0.03] md:grid-cols-[8rem_1fr_auto] md:items-baseline md:gap-x-8 md:px-4 md:py-7"
                  >
                    <time dateTime={n.date} className="text-sm tabular-nums text-slate">
                      <span className="sr-only">{t.notice.dateLabel} </span>
                      {n.displayDate}
                    </time>
                    <span className="text-base font-medium leading-[1.6] underline-offset-4 group-hover:underline md:text-lg">
                      {n.title}
                    </span>
                    {n.attachments.length > 0 && (
                      <Paperclip aria-label={t.notice.attachments} strokeWidth={1.5} className="hidden size-4 text-slate md:block" />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
