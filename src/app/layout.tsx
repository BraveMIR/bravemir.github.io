import type { Metadata, Viewport } from "next";
import { Archivo, Noto_Sans_KR } from "next/font/google";
import { LocaleProvider } from "@/components/LocaleProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/lib/site.config";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const notoKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  weight: ["300", "400", "500", "700"],
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "BRAVEMIR — Beyond the Ordinary.",
  description: "주식회사 브레이브미르 공식 홈페이지. 익숙함을 넘어, 새로운 가능성으로.",
  // Keep the site out of search engines: reachable by link only.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  openGraph: {
    title: "BRAVEMIR",
    description: "Beyond the Ordinary.",
    url: site.url,
    siteName: "BRAVEMIR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050b15",
};

const INTRO_SCRIPT = `(function(){try{if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("bravemir-intro-seen"))return;document.documentElement.setAttribute("data-intro","play")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${archivo.variable} ${notoKr.variable} antialiased`} suppressHydrationWarning>
      <head>
        {/* Decide the page-load intro before first paint (see .intro-curtain in globals.css):
            once per session, never for reduced motion or a deep link. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <noscript>
          <style>{"[data-reveal]{transform:none!important;opacity:1!important}"}</style>
        </noscript>
      </head>
      <body className="min-h-dvh">
        <LocaleProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </LocaleProvider>
      </body>
    </html>
  );
}
