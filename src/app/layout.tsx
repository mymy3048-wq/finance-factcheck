import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | 데이터로 검증하는 절세와 종목 스크리닝`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "현행 한국 세법 기반 연금저축·IRP·ISA 절세 실측 시뮬레이터와 DART 공시 기반 상장사 2,400여 곳 4단계 팩트체크 스크리너를 무료로 제공합니다.",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "HsXRlnJhL1ugxuoPVntQNBWRqu-m5ZlFimNEfk3d0aI",
    other: {
      "naver-site-verification": "b2e8a61c7326f5d3729d7ea96ebca8e7a0376e30",
    },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | 데이터로 검증하는 절세와 종목 스크리닝`,
    description:
      "연금저축·IRP·ISA 10년 절세 효과 실측 시뮬레이터와 DART 재무 팩트체크 종목 스크리너",
    images: [
      {
        url: "/og-default.png",
        width: 1200,
        height: 630,
        alt: "금융팩트체크 - 데이터로 검증하는 절세와 종목 스크리닝",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | 데이터로 검증하는 절세와 종목 스크리닝`,
    description:
      "연금저축·IRP·ISA 10년 절세 효과 실측 시뮬레이터와 DART 재무 팩트체크 종목 스크리너",
    images: ["/og-default.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="flex min-h-screen flex-col font-sans text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
