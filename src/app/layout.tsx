import type { Metadata, Viewport } from "next";
import { Archivo, Noto_Sans_KR } from "next/font/google";
import { LocaleProvider } from "@/components/LocaleProvider";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${archivo.variable} ${notoKr.variable} antialiased`}>
      <body className="min-h-dvh">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
