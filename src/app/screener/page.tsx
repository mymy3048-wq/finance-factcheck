import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import AdSlot from "@/components/AdSlot";
import ScreenerClient from "@/components/ScreenerClient";
import type { ScreenerDataset } from "@/lib/screener";

export const metadata: Metadata = {
  title: "전 종목 2,597곳 DART 팩트체크 스크리너",
  description:
    "코스피·코스닥 상장 보통주 2,597곳의 DART 확정 재무제표로 PER·PBR·ROE·배당률·자사주·상반기 영업이익 증가율을 직접 필터링하고 비교합니다.",
  openGraph: {
    title: "전 종목 2,597곳 DART 팩트체크 스크리너 | 금융팩트체크",
    description:
      "DART 사업·반기보고서 전수조사 기반 무료 한국 주식 재무 스크리너",
  },
};

function loadInitialPreview(): ScreenerDataset | undefined {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "data",
      "screener.json"
    );
    const raw = fs.readFileSync(filePath, "utf-8");
    const full = JSON.parse(raw) as ScreenerDataset;
    // Keep SSR HTML lightweight (~15KB) while rendering featured stocks for SEO;
    // ScreenerClient hydrates all 2,597 stocks from /data/screener.json on mount.
    return {
      ...full,
      items: full.items.slice(0, 30),
    };
  } catch {
    return undefined;
  }
}

export default function ScreenerPage() {
  const initialData = loadInitialPreview();

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          DART Full-Market Financial Screener
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          상장사 2,597곳 DART 팩트체크 스크리너
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          코스피·코스닥 상장 보통주 전 종목의 DART 사업보고서·반기보고서 확정
          재무제표를 수록했습니다. 프리셋 필터(12월 배당 TOP6, 자사주 10%+,
          저PER·고ROE, 밸류업 공시)와 상세 수치 조건(PER·PBR·ROE·배당률·자사주·상반기
          영업이익 증가율)을 자유롭게 조합해 검증해 보세요.
        </p>
      </header>

      <AdSlot
        slotId="screener-top-banner"
        label="종목 스크리너 상단 광고 슬롯"
      />

      <ScreenerClient initialData={initialData} />
    </div>
  );
}
