import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Youtube } from "lucide-react";
import { getAllNotes } from "@/lib/notes";

export const metadata: Metadata = {
  title: "데이터 팩트체크 노트 아카이브",
  description:
    "연말정산 연금저축·IRP 한도 실측, 자사주 10% 이상 전수조사, 배당성장 4단계 필터, 저PER·고ROE 및 HBM 반도체 소부장 DART 검증 리포트 아카이브입니다.",
  openGraph: {
    title: "데이터 팩트체크 노트 | 금융팩트체크",
    description: "세법과 DART 공시 데이터를 바탕으로 검증한 금융 해설 리포트",
  },
};

export default function NotesPage() {
  const notes = getAllNotes();

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-slate-200 pb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
          Research Archive
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          데이터 팩트체크 노트
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
          현행 세법 조항과 금융감독원 DART 확정 재무제표 전수조사 결과를
          표·지표·FAQ로 정리한 심층 리서치 아카이브입니다.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {notes.map((note) => (
          <Link
            key={note.slug}
            href={`/notes/${note.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition hover:border-brand-400 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-brand-600">{note.category}</span>
                <span className="text-slate-400">
                  {note.date} · 읽는 시간 {note.readTime}
                </span>
              </div>
              <h2 className="mt-2.5 text-lg font-bold leading-snug text-slate-900 group-hover:text-brand-600">
                {note.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {note.summary}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-slate-700 group-hover:text-brand-600">
                리포트 전문 읽기
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              {note.youtubeId && (
                <span className="inline-flex items-center gap-1 font-semibold text-red-600">
                  <Youtube className="h-3.5 w-3.5" />
                  영상 연계
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
