import type { Metadata } from "next";
import TaxSimulator from "@/components/TaxSimulator";
import { SITE_NAME, SITE_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "연금저축·IRP·ISA 절세 & 10년 실측 시뮬레이터",
  description:
    "총급여 5,500만 원 경계 세액공제율(16.5% vs 13.2%), 연금저축+IRP 합산 900만 원 한도, ISA 일반형·서민형 비과세 혜택을 실시간 차트로 시뮬레이션합니다.",
  keywords: [
    "연말정산 계산기",
    "연금저축 세액공제",
    "IRP 세액공제 한도",
    "중개형 ISA 절세",
    "절세 시뮬레이터",
    "총급여 5500만원 세액공제",
  ],
  alternates: {
    canonical: "/tax-calc/",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: `${SITE_URL}/tax-calc/`,
    siteName: SITE_NAME,
    title: "연금저축·IRP·ISA 절세 실측기 — 올해 환급액 & 10년 세후 격차 계산",
    description:
      "총급여 5,500만 원 경계와 합산 900만 원 공제 한도를 자동 반영해 올해 연말정산 환급액과 일반 과세 계좌(15.4%) 대비 10년 세후 자산 차이를 바로 확인하세요.",
    images: [
      {
        url: "/og-tax-calc.png",
        width: 1200,
        height: 630,
        alt: "연금저축·IRP·ISA 절세 실측 시뮬레이터 썸네일",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "연금저축·IRP·ISA 절세 실측기 | 금융팩트체크",
    description:
      "올해 연말정산 예상 환급액과 일반 계좌(15.4%) 대비 10년 세후 수령액 차이를 차트로 즉시 확인하세요.",
    images: ["/og-tax-calc.png"],
  },
};

export default function TaxCalcPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Korean Tax Simulator
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          연금저축·IRP·ISA 절세 &amp; 10년 실측 시뮬레이터
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
          슬라이더를 조절하거나 납입 금액을 직접 입력하면 올해 연말정산 예상
          환급액과 일반 과세 계좌(배당소득세 15.4%) 대비 장기 세후 자산 격차를
          실시간으로 산출합니다.
        </p>
      </header>

      <TaxSimulator />

      {/* Transparent Calculation Basis */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600 sm:p-6">
        <h2 className="text-sm font-bold text-slate-900">
          시뮬레이션 적용 세법 기준 안내
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            <strong>연금계좌 세액공제율:</strong> 총급여 5,500만 원 이하 16.5%,
            5,500만 원 초과 13.2% (지방소득세 포함)를 적용합니다.
          </li>
          <li>
            <strong>공제 한도 캡:</strong> 연금저축 단독 최대 600만 원,
            연금저축+IRP 합산 최대 900만 원 한도를 초과 입력 시 자동으로 900만 원
            한도까지만 세액공제에 반영합니다.
          </li>
          <li>
            <strong>ISA 과세 특례:</strong> 순수익 기준 일반형 200만 원, 서민형
            400만 원까지 비과세하며 초과 수익에는 9.9% 저율 분리과세를 적용합니다.
          </li>
          <li>
            <strong>장기 복리 비교 모델:</strong> 일반 과세 계좌는 매년 배당·이자
            수익에 15.4%가 원천징수된 뒤 세후 수익이 재투자되는 것으로, 연금계좌는
            운용 중 과세이연 후 만기 수령 시 5.5% 저율 연금소득세가 부과되는 것으로
            가정합니다.
          </li>
        </ul>
      </section>
    </div>
  );
}
