import type { Metadata } from "next";
import { ArrowUpRight, FileWarning, Mail, Youtube } from "lucide-react";
import { YOUTUBE_CHANNEL_NAME, YOUTUBE_CHANNEL_URL } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "문의 및 정정 요청",
  description:
    "금융팩트체크 데이터 오류 정정 요청, 신규 스크리닝 주제 제보 및 채널 협업 문의 방법을 안내합니다.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Contact &amp; Corrections
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          문의 및 데이터 정정 요청
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          DART 공시 정정에 따른 수치 수정 요청, 세법 개정 반영 제보, 또는 새로운
          팩트체크 분석 주제 제안이 있으시면 아래 채널을 통해 알려주세요.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Youtube className="h-6 w-6 text-red-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            유튜브 공식 채널 커뮤니티
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            가장 빠른 소통 창구입니다. 각 팩트체크 영상 댓글이나 채널 커뮤니티에
            분석을 원하는 조건(예: 부채비율, 배당성향, 특정 업종)을 남겨주시면
            다음 전수조사 리포트에 반영합니다.
          </p>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline"
          >
            {YOUTUBE_CHANNEL_NAME} 방문
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <Mail className="h-6 w-6 text-brand-600" />
          <h2 className="mt-3 text-base font-bold text-slate-900">
            제휴 및 정정 문의 안내
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
            금융 데이터 협업, 콘텐츠 인용, 저작권 또는 계산 오류 정정 문의는
            유튜브 채널 정보란의 공식 비즈니스 이메일을 통해 접수해 주시면
            영업일 기준 3일 이내에 검토 후 회신드립니다.
          </p>
          <a
            href={`${YOUTUBE_CHANNEL_URL}/about`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline"
          >
            채널 비즈니스 정보 확인
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
        <div className="flex items-center gap-2 font-bold text-slate-800">
          <FileWarning className="h-4 w-4 text-slate-500" />
          정정 요청 시 함께 알려주시면 빠른 확인이 가능합니다
        </div>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>오류가 발견된 페이지 주소 또는 종목명·티커</li>
          <li>근거가 되는 DART 공시 접수번호 또는 세법 조항</li>
          <li>계산기 입력 조건 (총급여 구간, 납입액, 수익률, 기간)</li>
        </ul>
      </section>
    </div>
  );
}
