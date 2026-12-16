import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NoticeList } from "@/components/NoticeList";
import { formatDate, getNotices } from "@/lib/notices";

export const metadata: Metadata = {
  title: "공고 — BRAVEMIR",
  description: "주식회사 브레이브미르 공고",
};

export default function NoticePage() {
  const notices = getNotices().map((n) => ({
    slug: n.slug,
    title: n.title,
    date: n.date,
    attachments: n.attachments,
    displayDate: formatDate(n.date),
  }));
  return (
    <>
      <Header />
      <main id="main" className="min-h-svh bg-paper">
        <NoticeList notices={notices} />
      </main>
      <Footer />
    </>
  );
}
