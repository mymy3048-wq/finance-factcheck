import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Database,
  PlayCircle,
  Youtube,
} from "lucide-react";
import { getAllNotes } from "@/lib/notes";
import { YOUTUBE_CHANNEL_URL } from "@/lib/siteConfig";

const FEATURED_VIDEOS = [
  {
    id: "BsdGjlC_nzY",
    tag: "자사주 10%+",
    title: "자사주 10% 이상 쥐고 배당·이익까지 늘린 기업 14곳 (2,401곳 전수)",
    summary: "매커스·빅솔론·혜인·안랩 등 금고 속 자사주 함정 거르는 4단계 필터",
  },
  {
    id: "v2io_4OpziM",
    tag: "고배당 성장",
    title: "배당금 3년 연속 늘리고 이익도 성장한 기업 17곳 (2,402곳 전수)",
    summary: "삼영무역·디지털대성·JW홀딩스 등 가짜 고배당 거르는 4단계 필터",
  },
  {
    id: "kIDrbmIiHE8",
    tag: "저PER·고ROE",
    title: "PER 8배 이하인데 ROE 12% 넘고 이익 급증한 기업 24곳",
    summary: "인카금융서비스·코나아이·이지바이오 등 가치함정 탈출 DART 검증",
  },
];

export default function HomePage() {
  const recentNotes = getAllNotes().slice(0, 3);

  return (
    <div className="space-y-14">
      {/* Editorial Header + Key Benchmarks */}
      <section className="border-b border-slate-200 pb-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="space-y-4 lg:col-span-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              FINFACT CHECK · DART &amp; TAX RESEARCH HUB
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.18]">
              공시 데이터와 세법으로 검증하는
              <br className="hidden sm:inline" /> 절세 전략과 종목 스크리닝
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-slate-600">
              추측이나 테마 대신 금융감독원 DART 확정 재무제표와 현행 소득세법
              조항으로 직접 계산합니다. 연금저축·IRP·ISA 장기 절세 실측부터
              상장사 2,400여 곳 4단계 팩트체크 리포트까지 한곳에서 확인하세요.
            </p>
          </div>

          {/* Real Research Metrics Strip */}
          <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-5 lg:col-span-4 lg:border-t-0 lg:pt-0">
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                DART 전수 대상
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
                2,402곳
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                검증 리서치
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
                138+편
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3.5">
              <div className="text-[11px] font-semibold text-slate-500">
                세법 공제 한도
              </div>
              <div className="mt-1 text-xl font-extrabold tabular-nums text-brand-600">
                900만
              </div>
            </div>
          </div>
        </div>

        {/* Core 2 Tools: Clean Research Cards */}
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          <Link
            href="/tax-calc"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-brand-500 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-brand-600">
                  <Calculator className="h-4 w-4" />
                  TAX SIMULATOR
                </span>
                <span className="text-xs font-medium text-slate-400">
                  실시간 세법 계산
                </span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900 group-hover:text-brand-600">
                연금저축·IRP·ISA 절세 실측기
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                총급여 5,500만 원 경계(16.5% vs 13.2%), 연금저축+IRP 900만 원
                한도 캡, ISA 일반형·서민형 비과세 혜택을 반영해 일반 과세 계좌
                대비 10년 뒤 세후 수령액 차이를 시뮬레이션합니다.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-brand-600">
              <span>내 연말정산 환급액 계산하기</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>

          <Link
            href="/screener"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-brand-500 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                  <Database className="h-4 w-4 text-brand-600" />
                  DART SCREENER
                </span>
                <span className="text-xs font-medium text-slate-400">
                  코스피·코스닥 보통주
                </span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900 group-hover:text-brand-600">
                상장사 4단계 팩트체크 스크리너
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                자사주 10%+, 3년 연속 배당성장, 저PER·고ROE, HBM·AI 반도체 소부장
                4단계 DART 필터를 통과한 핵심 기업을 지표별로 정렬하고 근거
                영상까지 바로 확인합니다.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-bold text-slate-900 group-hover:text-brand-600">
              <span>통과 종목 데이터 보기</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* Editorial Fact-Check Notes */}
      <section className="space-y-5">
        <div className="flex items-end justify-between border-b border-slate-200 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Research Notes
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              최신 데이터 팩트체크 노트
            </h2>
          </div>
          <Link
            href="/notes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-brand-600"
          >
            전체 리포트 보기
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {recentNotes.map((note) => (
            <Link
              key={note.slug}
              href={`/notes/${note.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-brand-400 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-brand-600">
                    {note.category}
                  </span>
                  <span className="text-slate-400">
                    {note.date} · {note.readTime}
                  </span>
                </div>
                <h3 className="mt-2.5 text-base font-bold leading-snug text-slate-900 group-hover:text-brand-600">
                  {note.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {note.summary}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-700 group-hover:text-brand-600">
                리포트 전문 읽기
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* YouTube Channel Research Strip */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600">
              <Youtube className="h-4 w-4" />
              YouTube Video Archive
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
              금융 팩트체크 대표 검증 영상
            </h2>
          </div>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-red-600"
          >
            @finance_data_lab 채널 전체 보기
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {FEATURED_VIDEOS.map((vid) => (
            <a
              key={vid.id}
              href={`https://www.youtube.com/watch?v=${vid.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-400"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {vid.tag}
                  </span>
                  <PlayCircle className="h-4 w-4 text-red-600 transition group-hover:scale-110" />
                </div>
                <h3 className="mt-3 text-sm font-bold leading-snug text-slate-900 group-hover:text-brand-600">
                  {vid.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {vid.summary}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-red-600">
                유튜브에서 영상 보기
                <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
