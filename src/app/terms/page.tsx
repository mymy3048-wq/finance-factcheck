import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "이용약관 및 투자 면책 고지",
  description:
    "금융팩트체크 서비스 이용약관과 금융·세무 정보 제공에 관한 책임 한계 및 투자 유의사항을 안내합니다.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          이용약관 및 투자 면책 고지
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          시행일자: 2026년 11월 1일 · 운영자: 금융팩트체크 (FinFact Check)
        </p>
      </header>

      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-700 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            1. 정보 제공 목적 및 투자 권유 아님
          </h2>
          <p>
            금융팩트체크에서 제공하는 모든 시뮬레이션 결과, 상장사 재무 스크리닝 데이터,
            팩트체크 노트 및 연계 유튜브 영상은 일반적인 정보 제공 및 교육 목적을 위해
            작성되었습니다. 본 사이트의 어떠한 내용도 특정 금융투자상품의 매수·매도 권유,
            투자 자문 또는 세무 대리 행위로 해석될 수 없습니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            2. 데이터의 정확성 및 시차
          </h2>
          <p>
            스크리너 및 리포트에 표시되는 기업 재무 지표는 금융감독원 전자공시시스템(DART)
            공개 자료를 기준으로 산출되나, 기업의 정정 공시, 결산일 변경, 주가 변동 등에
            따라 실시간 시세 및 최신 공시와 차이가 발생할 수 있습니다. 투자 결정 전 반드시
            원 공시 자료와 증권사 HTS/MTS를 직접 확인하시기 바랍니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. 세법 계산 시뮬레이션의 한계
          </h2>
          <p>
            연금저축·IRP·ISA 절세 실측 시뮬레이터는 표준 세법 공식을 기반으로 예상 수치를
            산출합니다. 실제 연말정산 환급액은 개인의 결정세액, 타 세액공제 항목, 종합소득
            합산 여부, 향후 세법 개정 등에 따라 달라질 수 있으므로 정확한 세무 신고는 국세청
            홈택스 또는 전문 세무사를 통해 확인하시기 바랍니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            4. 책임의 한계 및 저작권
          </h2>
          <p>
            이용자가 본 사이트의 정보를 참고하여 행한 투자·세무 의사결정 및 그 결과에 대한
            책임은 전적으로 이용자 본인에게 있습니다. 사이트 내 자체 작성된 텍스트, 계산
            구조, 표 및 해설 리포트의 저작권은 금융팩트체크에 있으며 출처 표기 없는 무단
            복제 및 상업적 재배포를 금합니다.
          </p>
        </section>
      </div>
    </article>
  );
}
