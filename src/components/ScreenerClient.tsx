"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Database,
  PlayCircle,
  Search,
} from "lucide-react";
import type {
  ScreenerDataset,
  ScreenerStock,
  ScreenerTag,
} from "@/lib/screener";

type FilterOption = "전체" | ScreenerTag;
type SortKey = "per" | "pbr" | "roe" | "dividendYield" | "treasuryRatio";
type SortDir = "asc" | "desc";

const FILTER_TABS: FilterOption[] = [
  "전체",
  "12월 배당 TOP6",
  "자사주 10%+",
  "고배당",
  "저PER·고ROE",
  "소부장",
];

const TAG_STYLES: Record<ScreenerTag, string> = {
  "12월 배당 TOP6": "bg-rose-50 text-rose-700 border-rose-200",
  "자사주 10%+": "bg-emerald-50 text-emerald-700 border-emerald-200",
  고배당: "bg-blue-50 text-brand-700 border-blue-200",
  "저PER·고ROE": "bg-amber-50 text-amber-800 border-amber-200",
  소부장: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function ScreenerClient({
  initialData,
}: {
  initialData?: ScreenerDataset;
}) {
  const [dataset, setDataset] = useState<ScreenerDataset | null>(
    initialData ?? null
  );
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<FilterOption>("전체");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("dividendYield");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  useEffect(() => {
    let cancelled = false;
    fetch("/data/screener.json")
      .then((res) => {
        if (!res.ok) throw new Error("스크리너 데이터를 불러오지 못했습니다.");
        return res.json() as Promise<ScreenerDataset>;
      })
      .then((data) => {
        if (!cancelled) {
          setDataset(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled && !initialData) {
          setError(err instanceof Error ? err.message : "오류가 발생했습니다.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initialData]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "per" || key === "pbr" ? "asc" : "desc");
    }
  };

  const filteredStocks = useMemo(() => {
    const items: ScreenerStock[] = dataset?.items ?? [];
    const q = query.trim().toLowerCase();

    return items
      .filter((stock) => {
        const matchesTab =
          activeTab === "전체" || stock.tags.includes(activeTab);
        const matchesQuery =
          !q ||
          stock.name.toLowerCase().includes(q) ||
          stock.ticker.includes(q) ||
          stock.sector.toLowerCase().includes(q);
        return matchesTab && matchesQuery;
      })
      .sort((a, b) => {
        const diff = a[sortKey] - b[sortKey];
        return sortDir === "asc" ? diff : -diff;
      });
  }, [dataset, activeTab, query, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-brand-600" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-brand-600" />
    );
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        상장사 스크리닝 데이터를 불러오는 중입니다...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Meta Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-brand-600" />
          <span>
            전수조사 모집단:{" "}
            <strong className="text-slate-900">
              {dataset?.universeCount.toLocaleString("ko-KR")}개 상장 보통주
            </strong>{" "}
            · 조건 일치:{" "}
            <strong className="text-brand-600">
              {filteredStocks.length}개 종목
            </strong>
          </span>
        </div>
        <span className="text-slate-400">
          기준일: {dataset?.updatedAt} · {dataset?.source}
        </span>
      </div>

      {/* Filter Tabs + Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="종목명, 티커, 섹터 검색..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">종목명 / 티커</th>
                <th className="px-3 py-3">통과 필터</th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("per")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    PER <SortIcon col="per" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("pbr")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    PBR <SortIcon col="pbr" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("roe")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    ROE <SortIcon col="roe" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("dividendYield")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    배당률 <SortIcon col="dividendYield" />
                  </button>
                </th>
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("treasuryRatio")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    자사주 <SortIcon col="treasuryRatio" />
                  </button>
                </th>
                <th className="px-4 py-3">DART 팩트체크 요약</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStocks.map((s) => (
                <tr key={s.ticker} className="transition hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-400">
                      {s.ticker} · {s.market} · {s.sector}
                    </div>
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {s.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${TAG_STYLES[tag]}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-2.5 py-3.5 text-right font-semibold tabular-nums text-slate-800">
                    {s.per.toFixed(1)}배
                  </td>
                  <td className="px-2.5 py-3.5 text-right font-semibold tabular-nums text-slate-800">
                    {s.pbr.toFixed(2)}배
                  </td>
                  <td className="px-2.5 py-3.5 text-right font-semibold tabular-nums text-slate-900">
                    {s.roe.toFixed(1)}%
                  </td>
                  <td className="px-2.5 py-3.5 text-right font-bold tabular-nums text-brand-600">
                    {s.dividendYield.toFixed(1)}%
                  </td>
                  <td className="px-2.5 py-3.5 text-right font-semibold tabular-nums text-emerald-700">
                    {s.treasuryRatio.toFixed(1)}%
                  </td>
                  <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                    <div>{s.factCheck}</div>
                    {s.youtubeId && (
                      <a
                        href={`https://www.youtube.com/watch?v=${s.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        검증 영상 보기
                      </a>
                    )}
                  </td>
                </tr>
              ))}
              {filteredStocks.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-slate-400"
                  >
                    조건에 일치하는 종목이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>정렬:</span>
          <div className="flex flex-wrap gap-1">
            {(
              [
                ["dividendYield", "배당률"],
                ["roe", "ROE"],
                ["treasuryRatio", "자사주"],
                ["per", "PER"],
              ] as [SortKey, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => handleSort(k)}
                className={`rounded-md border px-2 py-1 font-semibold ${
                  sortKey === k
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {label} {sortKey === k ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </button>
            ))}
          </div>
        </div>

        {filteredStocks.map((s) => (
          <article
            key={s.ticker}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                <p className="text-xs text-slate-400">
                  {s.ticker} · {s.market} · {s.sector}
                </p>
              </div>
              <div className="flex flex-wrap justify-end gap-1">
                {s.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${TAG_STYLES[tag]}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-5 gap-1.5 rounded-lg bg-slate-50 p-2 text-center">
              <div>
                <div className="text-[10px] text-slate-400">PER</div>
                <div className="text-xs font-bold text-slate-800">
                  {s.per.toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">PBR</div>
                <div className="text-xs font-bold text-slate-800">
                  {s.pbr.toFixed(2)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">ROE</div>
                <div className="text-xs font-bold text-slate-900">
                  {s.roe.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">배당</div>
                <div className="text-xs font-bold text-brand-600">
                  {s.dividendYield.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">자사주</div>
                <div className="text-xs font-bold text-emerald-700">
                  {s.treasuryRatio.toFixed(1)}%
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {s.factCheck}
            </p>

            {s.youtubeId && (
              <a
                href={`https://www.youtube.com/watch?v=${s.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                유튜브 검증 영상 보기
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
