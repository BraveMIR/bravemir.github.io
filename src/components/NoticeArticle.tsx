"use client";

import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import type { Notice } from "@/lib/notices";

export function NoticeArticle({ notice, displayDate }: { notice: Notice; displayDate: string }) {
  const { t } = useLocale();

  return (
    <article className="gutter bg-paper pt-36 pb-28 text-ink md:pt-44 md:pb-40">
      <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-3">
          <Link
            href="/notice/"
            className="-my-2 inline-flex items-center gap-2 py-2 text-sm text-slate transition-colors hover:text-ink"
          >
            <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
            {t.notice.back}
          </Link>
        </div>

        <div className="lg:col-span-9" lang="ko">
          <header className="border-b border-ink pb-8">
            <time dateTime={notice.date} className="text-sm tabular-nums text-slate">
              <span className="sr-only">{t.notice.dateLabel} </span>
              {displayDate}
            </time>
            <h1 className="mt-3 text-[clamp(1.5rem,3vw,2.25rem)] font-medium leading-[1.35]">{notice.title}</h1>
          </header>

          <div className="notice-body pt-10" dangerouslySetInnerHTML={{ __html: notice.html }} />

          {notice.attachments.length > 0 && (
            <section aria-labelledby="attachments-heading" className="mt-14 border-t border-line-light pt-8">
              <h2 id="attachments-heading" className="text-sm text-slate">
                {t.notice.attachments}
              </h2>
              <ul className="mt-4 flex flex-col gap-1">
                {notice.attachments.map((a) => (
                  <li key={a.href}>
                    <a
                      href={a.href}
                      download
                      className="-mx-2 inline-flex items-center gap-3 px-2 py-2 text-base underline-offset-4 hover:underline"
                    >
                      <Download aria-hidden strokeWidth={1.5} className="size-4 text-slate" />
                      {a.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
