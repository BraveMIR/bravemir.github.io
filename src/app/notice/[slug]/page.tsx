import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { NoticeArticle } from "@/components/NoticeArticle";
import { NoticeList } from "@/components/NoticeList";
import { formatDate, getNotice, getNotices } from "@/lib/notices";

export const dynamicParams = false;

// Static export refuses an empty list, so with no notices yet one placeholder path is built.
// It shows the empty list and is kept out of search results.
const PLACEHOLDER = "none";

export function generateStaticParams() {
  const slugs = getNotices().map((n) => ({ slug: n.slug }));
  return slugs.length ? slugs : [{ slug: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/notice/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const notice = getNotice(slug);
  if (!notice) return { title: "공고 — BRAVEMIR", robots: { index: false } };
  return { title: notice ? `${notice.title} — BRAVEMIR` : "공고 — BRAVEMIR" };
}

export default async function NoticeDetailPage({ params }: PageProps<"/notice/[slug]">) {
  const { slug } = await params;
  const notice = getNotice(slug);
  if (!notice) {
    if (slug !== PLACEHOLDER) notFound();
    return (
      <>
        <Header />
        <main id="main" className="min-h-svh bg-paper">
          <NoticeList notices={[]} />
        </main>
        <Footer />
      </>
    );
  }
  return (
    <>
      <Header />
      <main id="main" className="min-h-svh bg-paper">
        <NoticeArticle notice={notice} displayDate={formatDate(notice.date)} />
      </main>
      <Footer />
    </>
  );
}
