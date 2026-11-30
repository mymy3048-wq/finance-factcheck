import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import AdSlot from "@/components/AdSlot";
import ScreenerClient from "@/components/ScreenerClient";
import type { ScreenerDataset } from "@/lib/screener";

export const metadata: Metadata = {
  title: "상장사 4단계 팩트체크 스크리너",
  description:
    "금융감독원 DART 사업·반기보고서 확정 재무제표 기반으로 자사주 10%+, 3년 연속 배당성장, 저PER·고ROE, 반도체 소부장 4단계 필터 통과 종목을 조회·정렬합니다.",
  openGraph: {
    title: "상장사 4단계 팩트체크 스크리너 | 금융팩트체크",
    description:
      "DART 공시 재무제표 전수조사 통과 종목(자사주·고배당·저PER·소부장) 비교 스크리너",
  },
};

function loadInitialScreener(): ScreenerDataset | undefined {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "data",
      "screener.json"
    );
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as ScreenerDataset;
  } catch {
    return undefined;
  }
}

export default function ScreenerPage() {
  const initialData = loadInitialScreener();

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          DART Financial Screener
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          상장사 4단계 팩트체크 스크리너
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          코스피·코스닥 상장 보통주 2,400여 곳의 DART 사업보고서·반기보고서 확정
          재무제표를 전수 검증해 자사주 10%+, 고배당 성장, 저PER·고ROE, 반도체
          소부장 4단계 필터를 통과한 핵심 기업을 비교할 수 있습니다.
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
