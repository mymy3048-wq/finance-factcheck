import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Database, FileText, Youtube } from "lucide-react";
import { YOUTUBE_CHANNEL_NAME, YOUTUBE_CHANNEL_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "소개 및 검증 원칙",
  description:
    "금융팩트체크의 운영 철학, 금융감독원 DART 확정 재무제표 기반 4단계 스크리닝 방법론, 그리고 유튜브 채널(@finance_data_lab) 연동 리서치 기준을 안내합니다.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="space-y-3 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          About FinFact Check
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          감이 아닌 공시 데이터와 세법으로 검증합니다
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          금융팩트체크는 개인 투자자가 마주하는 세금 계산과 종목 선별의 막연함을
          줄이기 위해 만들어진 독립 금융 데이터 리서치 웹 허브입니다.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          1. 데이터 출처 및 4단계 검증 원칙
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <Database className="h-5 w-5 text-brand-600" />
            <h3 className="mt-3 text-sm font-bold text-slate-900">
              DART 확정 재무제표 전수조사
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              추정치나 소문이 아닌 금융감독원 전자공시시스템(DART)의 사업보고서·반기보고서
              확정 수치만을 사용해 코스피·코스닥 상장 보통주 2,400여 곳을 전수 검증합니다.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <FileText className="h-5 w-5 text-brand-600" />
            <h3 className="mt-3 text-sm font-bold text-slate-900">
              현행 세법 조항 기반 계산 모델
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              소득세법 및 조세특례제한법의 세액공제율(16.5%·13.2%), 연금저축+IRP 900만 원
              합산 한도, ISA 비과세 및 9.9% 분리과세 규정을 경계값 단위 테스트로 검증해 반영합니다.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">2. 편집 및 독립성 원칙</h2>
        <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              <strong>종목 추천 금지:</strong> 본 사이트의 스크리너와 리포트는 객관적 통계
              필터링 결과이며, 특정 종목의 매수·매도나 목표 주가를 제시하지 않습니다.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              <strong>탈락 기업 공개:</strong> 통과 종목만 부각하지 않고, 각 필터 단계에서 몇
              곳이 어떤 사유로 탈락했는지 깔때기(Funnel) 수치를 투명하게 공개합니다.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <span>
              <strong>오류 정정 원칙:</strong> 공시 정정이나 세법 개정 사항이 확인되면 즉시
              계산 로직과 리포트를 업데이트하고 기준일을 명시합니다.
            </span>
          </li>
        </ul>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400">
            <Youtube className="h-4 w-4" />
            공식 유튜브 채널 연동
          </div>
          <h2 className="text-lg font-bold">{YOUTUBE_CHANNEL_NAME}</h2>
          <p className="text-xs leading-relaxed text-slate-300">
            138편 이상의 DART 전수조사 및 금융 팩트체크 영상과 본 웹 허브의
            데이터를 함께 확인하실 수 있습니다.
          </p>
        </div>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
        >
          유튜브 채널 방문
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </section>

      <div className="flex flex-wrap gap-3 text-sm font-semibold">
        <Link href="/tax-calc" className="text-brand-600 hover:underline">
          절세 실측 시뮬레이터 바로가기 →
        </Link>
        <Link href="/screener" className="text-brand-600 hover:underline">
          상장사 팩트체크 스크리너 바로가기 →
        </Link>
      </div>
    </div>
  );
}
