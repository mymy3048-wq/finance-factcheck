import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  Database,
  Youtube,
} from "lucide-react";
import { getAllNotes, getNoteBySlug } from "@/lib/notes";
import AdSlot from "@/components/AdSlot";

export function generateStaticParams() {
  return getAllNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) return { title: "노트를 찾을 수 없습니다" };

  return {
    title: note.title,
    description: note.summary,
    openGraph: {
      title: `${note.title} | 금융팩트체크`,
      description: note.summary,
      type: "article",
      publishedTime: note.date,
    },
  };
}

function renderBoldInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <Link
        href="/notes"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" />
        팩트체크 노트 목록으로
      </Link>

      <header className="space-y-3 border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-brand-600">{note.category}</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">
            작성일 {note.date} · 읽는 시간 {note.readTime}
          </span>
        </div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
          {note.title}
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          {note.summary}
        </p>
      </header>

      {/* Companion YouTube Video Bar */}
      {note.youtubeId && (
        <a
          href={`https://www.youtube.com/watch?v=${note.youtubeId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 transition hover:border-red-300 hover:bg-red-50/40"
        >
          <div className="flex items-start gap-3">
            <Youtube className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <div className="text-xs font-bold text-red-600">
                유튜브 검증 영상 함께 보기
              </div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {note.youtubeTitle || note.title}
              </div>
            </div>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
        </a>
      )}

      {/* Article Body */}
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-9">
        {note.blocks.map((block, index) => {
          if (block.type === "h2") {
            return (
              <h2
                key={index}
                className="border-b border-slate-100 pb-2 pt-4 text-xl font-extrabold text-slate-900 first:pt-0"
              >
                {block.text}
              </h2>
            );
          }

          if (block.type === "h3") {
            return (
              <h3
                key={index}
                className="pt-2 text-base font-bold text-slate-900"
              >
                {block.text}
              </h3>
            );
          }

          if (block.type === "blockquote") {
            return (
              <blockquote
                key={index}
                className="rounded-lg border-l-4 border-brand-500 bg-brand-50/50 px-4 py-3.5 text-sm leading-relaxed text-slate-800"
              >
                {renderBoldInline(block.text ?? "")}
              </blockquote>
            );
          }

          if (block.type === "table" && block.headers && block.rows) {
            return (
              <div
                key={index}
                className="overflow-x-auto rounded-lg border border-slate-200"
              >
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-bold text-slate-700">
                      {block.headers.map((h, hi) => (
                        <th key={hi} className="whitespace-nowrap px-3.5 py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="hover:bg-slate-50/50">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className="whitespace-nowrap px-3.5 py-2.5 tabular-nums text-slate-700"
                          >
                            {renderBoldInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          if (block.type === "ul" && block.items) {
            return (
              <ul
                key={index}
                className="list-disc space-y-2.5 pl-5 text-sm leading-7 text-slate-700 sm:text-[15px]"
              >
                {block.items.map((item, i) => (
                  <li key={i}>{renderBoldInline(item)}</li>
                ))}
              </ul>
            );
          }

          return (
            <p
              key={index}
              className="text-sm leading-7 text-slate-700 sm:text-[15px]"
            >
              {renderBoldInline(block.text ?? "")}
            </p>
          );
        })}
      </div>

      <AdSlot
        slotId="note-detail-bottom"
        label="노트 상세 하단 광고 슬롯"
      />

      {/* Related Tools CTA */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/tax-calc"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-500"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-slate-900">
              절세 실측 시뮬레이터
            </div>
            <div className="text-xs text-slate-500">
              내 연봉 기준 환급액 직접 계산하기
            </div>
          </div>
        </Link>

        <Link
          href="/screener"
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-500"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
            <Database className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-slate-900">
              상장사 팩트체크 스크리너
            </div>
            <div className="text-xs text-slate-500">
              자사주·고배당·저PER·소부장 통과 종목 보기
            </div>
          </div>
        </Link>
      </div>
    </article>
  );
}
