import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description:
    "금융팩트체크의 개인정보 처리, 쿠키 및 Google AdSense 맞춤형 광고 정책에 관한 안내입니다.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          개인정보처리방침
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          시행일자: 2026년 11월 1일 · 운영자: 금융팩트체크 (FinFact Check)
        </p>
      </header>

      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-700 sm:p-8">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            1. 개인정보의 수집 및 이용
          </h2>
          <p>
            금융팩트체크(이하 &quot;사이트&quot;)는 회원가입 절차 없이 누구나 이용할 수 있는
            정적 정보 제공 서비스입니다. 절세 시뮬레이터에서 사용자가 입력하는 급여 구간,
            납입액, 수익률 등의 수치는 <strong>사용자의 브라우저 내부에서만 실시간 계산</strong>되며
            외부 서버로 전송되거나 저장되지 않습니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            2. 쿠키(Cookie) 및 Google AdSense 광고 안내
          </h2>
          <p>
            본 사이트는 서비스 운영 및 콘텐츠 품질 유지를 위해 Google AdSense 등 제3자
            광고 서비스를 게재할 수 있습니다.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Google을 포함한 제3자 공급업체는 쿠키를 사용하여 사용자의 본 사이트 또는
              다른 웹사이트 방문 기록을 기반으로 맞춤형 광고를 게재할 수 있습니다.
            </li>
            <li>
              Google의 광고 쿠키 사용으로 Google 및 파트너는 사용자의 사이트 방문 기록을
              기반으로 적절한 광고를 표시할 수 있습니다.
            </li>
            <li>
              사용자는{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-600 underline"
              >
                Google 광고 설정
              </a>{" "}
              또는{" "}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-600 underline"
              >
                aboutads.info
              </a>
              에서 맞춤형 광고를 언제든지 거부(Opt-out)할 수 있습니다.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            3. 접속 로그 및 통계 분석
          </h2>
          <p>
            호스팅 인프라(Cloudflare Pages / Vercel) 및 웹 분석 도구를 통해 비식별 접속
            통계(방문 페이지, 기기 유형, 유입 경로 등)가 자동 수집될 수 있으며, 이는
            사이트 성능 개선과 콘텐츠 기획 목적으로만 활용됩니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            4. 외부 링크에 대한 책임
          </h2>
          <p>
            본 사이트에는 유튜브(YouTube), 금융감독원 전자공시시스템(DART) 등 외부 사이트로
            연결되는 링크가 포함될 수 있습니다. 외부 사이트의 개인정보 보호 정책은 해당
            사이트의 방침을 따릅니다.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">
            5. 개인정보 보호 문의
          </h2>
          <p>
            개인정보 처리 및 정책에 관한 문의 사항은 사이트 내{" "}
            <a href="/contact" className="font-semibold text-brand-600 underline">
              문의 안내 페이지
            </a>
            를 통해 접수하실 수 있습니다.
          </p>
        </section>
      </div>
    </article>
  );
}
