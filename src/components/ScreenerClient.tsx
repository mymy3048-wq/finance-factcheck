"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  Link2,
  PlayCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type {
  ScreenerDataset,
  ScreenerStock,
  ScreenerTag,
} from "@/lib/screener";

type FilterOption = "전체" | ScreenerTag;
type MarketOption = "전체" | "코스피" | "코스닥";
type SortKey =
  | "per"
  | "pbr"
  | "roe"
  | "dividendYield"
  | "treasuryRatio"
  | "opGrowthH1";
type SortDir = "asc" | "desc";

const PAGE_SIZE = 50;
const FREE_CSV_LIMIT = 30;
// TODO: 크몽 상품 등록 후 상품 URL로 교체
const KMONG_GIG_URL =
  "https://kmong.com/search?keyword=%EC%A3%BC%EC%8B%9D+%EB%8D%B0%EC%9D%B4%ED%84%B0&type=gigs";

const FILTER_TABS: FilterOption[] = [
  "전체",
  "12월 배당 TOP6",
  "자사주 10%+",
  "고배당",
  "저PER·고ROE",
  "밸류업 공시",
  "소부장",
];

const TAG_STYLES: Record<ScreenerTag, string> = {
  "12월 배당 TOP6": "bg-rose-50 text-rose-700 border-rose-200",
  "자사주 10%+": "bg-emerald-50 text-emerald-700 border-emerald-200",
  고배당: "bg-blue-50 text-brand-700 border-blue-200",
  "저PER·고ROE": "bg-amber-50 text-amber-800 border-amber-200",
  "밸류업 공시": "bg-indigo-50 text-indigo-700 border-indigo-200",
  소부장: "bg-slate-100 text-slate-700 border-slate-200",
};

interface CustomFilters {
  maxPer: string;
  maxPbr: string;
  minRoe: string;
  minDiv: string;
  minTreasury: string;
  minOpGrowth: string;
}

const EMPTY_FILTERS: CustomFilters = {
  maxPer: "",
  maxPbr: "",
  minRoe: "",
  minDiv: "",
  minTreasury: "",
  minOpGrowth: "",
};

function parseNum(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export default function ScreenerClient({
  initialData,
}: {
  initialData?: ScreenerDataset;
}) {
  const [dataset, setDataset] = useState<ScreenerDataset | null>(
    initialData ?? null
  );
  const [hydratedFull, setHydratedFull] = useState(false);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<FilterOption>("전체");
  const [market, setMarket] = useState<MarketOption>("전체");
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<CustomFilters>(EMPTY_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>("dividendYield");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [page, setPage] = useState(1);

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
          setHydratedFull(true);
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

  // Reset to page 1 when filters/search/sort change
  useEffect(() => {
    setPage(1);
  }, [activeTab, market, query, filters, sortKey, sortDir]);

  const activeCustomCount = useMemo(() => {
    return Object.values(filters).filter((v) => v.trim() !== "").length;
  }, [filters]);

  const tabCounts = useMemo(() => {
    const items = dataset?.items ?? [];
    const counts: Record<FilterOption, number> = {
      전체: items.length,
      "12월 배당 TOP6": 0,
      "자사주 10%+": 0,
      고배당: 0,
      "저PER·고ROE": 0,
      "밸류업 공시": 0,
      소부장: 0,
    };
    for (const s of items) {
      for (const t of s.tags) {
        if (t in counts) counts[t] += 1;
      }
    }
    return counts;
  }, [dataset]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "per" || key === "pbr" ? "asc" : "desc");
    }
  };

  const [copied, setCopied] = useState(false);

  // Restore filter state from URL query on mount (shareable links)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab && (FILTER_TABS as string[]).includes(tab)) {
      setActiveTab(tab as FilterOption);
    }
    const mkt = params.get("market");
    if (mkt === "코스피" || mkt === "코스닥") setMarket(mkt);
    const q = params.get("q");
    if (q) setQuery(q);
    const next: CustomFilters = { ...EMPTY_FILTERS };
    (Object.keys(EMPTY_FILTERS) as (keyof CustomFilters)[]).forEach((k) => {
      const v = params.get(k);
      if (v) next[k] = v;
    });
    if (Object.values(next).some((v) => v !== "")) {
      setFilters(next);
      setShowFilters(true);
    }
    const sk = params.get("sort");
    if (sk && ["per","pbr","roe","dividendYield","treasuryRatio","opGrowthH1"].includes(sk)) {
      setSortKey(sk as SortKey);
    }
    const sd = params.get("dir");
    if (sd === "asc" || sd === "desc") setSortDir(sd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reflect filter state into URL without navigation
  useEffect(() => {
    const params = new URLSearchParams();
    if (activeTab !== "전체") params.set("tab", activeTab);
    if (market !== "전체") params.set("market", market);
    if (query.trim()) params.set("q", query.trim());
    (Object.keys(filters) as (keyof CustomFilters)[]).forEach((k) => {
      if (filters[k].trim()) params.set(k, filters[k].trim());
    });
    if (sortKey !== "dividendYield") params.set("sort", sortKey);
    if (sortDir !== "desc") params.set("dir", sortDir);
    const qs = params.toString();
    const url = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", url);
  }, [activeTab, market, query, filters, sortKey, sortDir]);

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const downloadCsv = () => {
    const rows = filteredStocks.slice(0, FREE_CSV_LIMIT);
    const header = ["종목코드","종목명","시장","업종","PER","PBR","ROE(%)","배당수익률(%)","자사주비율(%)","상반기영업이익증가율(%)","시가총액","배당성향(%)","태그"];
    const esc = (v: string | number | undefined) => {
      const t = v === undefined ? "" : String(v);
      return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const lines = rows.map((r) =>
      [r.ticker, r.name, r.market, r.sector, r.per, r.pbr, r.roe, r.dividendYield, r.treasuryRatio, r.opGrowthH1, r.mcap ?? "", r.payout ?? "", r.tags.join(";")].map(esc).join(",")
    );
    const csv = "\uFEFF" + [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `screener-top${rows.length}-${dataset?.updatedAt ?? "data"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAll = () => {
    setActiveTab("전체");
    setMarket("전체");
    setQuery("");
    setFilters(EMPTY_FILTERS);
  };

  const filteredStocks = useMemo(() => {
    const items: ScreenerStock[] = dataset?.items ?? [];
    const q = query.trim().toLowerCase();

    const maxPer = parseNum(filters.maxPer);
    const maxPbr = parseNum(filters.maxPbr);
    const minRoe = parseNum(filters.minRoe);
    const minDiv = parseNum(filters.minDiv);
    const minTreasury = parseNum(filters.minTreasury);
    const minOpGrowth = parseNum(filters.minOpGrowth);

    return items
      .filter((stock) => {
        if (activeTab !== "전체" && !stock.tags.includes(activeTab)) {
          return false;
        }
        if (market !== "전체" && stock.market !== market) {
          return false;
        }
        if (
          q &&
          !stock.name.toLowerCase().includes(q) &&
          !stock.ticker.includes(q) &&
          !stock.sector.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (maxPer !== null && (stock.per <= 0 || stock.per > maxPer)) {
          return false;
        }
        if (maxPbr !== null && (stock.pbr <= 0 || stock.pbr > maxPbr)) {
          return false;
        }
        if (minRoe !== null && stock.roe < minRoe) {
          return false;
        }
        if (minDiv !== null && stock.dividendYield < minDiv) {
          return false;
        }
        if (minTreasury !== null && stock.treasuryRatio < minTreasury) {
          return false;
        }
        if (minOpGrowth !== null && stock.opGrowthH1 < minOpGrowth) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        // For PER/PBR ascending, push non-positive (missing/loss) values to the bottom
        if ((sortKey === "per" || sortKey === "pbr") && sortDir === "asc") {
          const aInvalid = av <= 0;
          const bInvalid = bv <= 0;
          if (aInvalid && !bInvalid) return 1;
          if (!aInvalid && bInvalid) return -1;
        }
        const diff = av - bv;
        return sortDir === "asc" ? diff : -diff;
      });
  }, [dataset, activeTab, market, query, filters, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredStocks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedStocks = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredStocks.slice(start, start + PAGE_SIZE);
  }, [filteredStocks, safePage]);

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
        상장사 2,597곳 DART 데이터를 불러오는 중입니다...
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
    <div className="space-y-4">
      {/* Meta Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 shrink-0 text-brand-600" />
          <span>
            수록 모집단:{" "}
            <strong className="text-slate-900">
              {(dataset?.universeCount ?? 0).toLocaleString("ko-KR")}개 상장 보통주
            </strong>
            {!hydratedFull && (
              <span className="ml-1 text-slate-400">(전체 로딩 중...)</span>
            )}{" "}
            · 조건 일치:{" "}
            <strong className="text-brand-600">
              {filteredStocks.length.toLocaleString("ko-KR")}개 종목
            </strong>
          </span>
        </div>
        <span className="text-slate-400">
          기준일: {dataset?.updatedAt} · {dataset?.source}
        </span>
      </div>

      {/* Actions: free CSV, share link, paid full data CTA */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
        >
          <Download className="h-4 w-4" />
          상위 {FREE_CSV_LIMIT}개 CSV 무료 다운로드
        </button>
        <button
          type="button"
          onClick={copyShareLink}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
        >
          <Link2 className="h-4 w-4" />
          {copied ? "링크 복사됨" : "이 조건 링크 복사"}
        </button>
        <a
          href={KMONG_GIG_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-700 sm:text-sm"
        >
          전체 명단 엑셀 + 맞춤 조건 데이터 받기
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      {filteredStocks.length > FREE_CSV_LIMIT && (
        <p className="text-xs text-slate-500">
          조건 일치 {filteredStocks.length.toLocaleString("ko-KR")}개 중 상위 {FREE_CSV_LIMIT}개까지 무료로 제공합니다.
          전체 명단과 맞춤 조건 스크리닝 결과는 위 버튼에서 신청할 수 있습니다.
        </p>
      )}

      {/* Preset Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_TABS.map((tab) => {
          const active = activeTab === tab;
          const cnt = tabCounts[tab];
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition sm:text-sm ${
                active
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {cnt.toLocaleString("ko-KR")}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Market + Detailed Filter Toggle */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Market pills */}
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {(["전체", "코스피", "코스닥"] as MarketOption[]).map((mk) => (
              <button
                key={mk}
                type="button"
                onClick={() => setMarket(mk)}
                className={`rounded-md px-2.5 py-1.5 transition ${
                  market === mk
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {mk}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition ${
              showFilters || activeCustomCount > 0
                ? "border-brand-600 bg-brand-50 text-brand-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            상세 수치 필터
            {activeCustomCount > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] text-white">
                {activeCustomCount}
              </span>
            )}
          </button>

          {(activeTab !== "전체" ||
            market !== "전체" ||
            query.trim() !== "" ||
            activeCustomCount > 0) && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              초기화
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="종목명, 티커(6자리), 업종 검색..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </div>
      </div>

      {/* Detailed Numeric Filter Drawer */}
      {showFilters && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700">
              원하는 재무 기준을 직접 입력하세요 (비워두면 제한 없음)
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    ...EMPTY_FILTERS,
                    maxPbr: "0.85",
                    minRoe: "10",
                    minDiv: "4",
                    minOpGrowth: "15",
                  })
                }
                className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
              >
                12월 배당 4단계 공식 적용
              </button>
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    ...EMPTY_FILTERS,
                    maxPer: "8",
                    maxPbr: "1.0",
                    minRoe: "12",
                  })
                }
                className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
              >
                저평가 고수익 (PER≤8·PBR≤1·ROE≥12%)
              </button>
              <button
                type="button"
                onClick={() =>
                  setFilters({
                    ...EMPTY_FILTERS,
                    minTreasury: "10",
                    minDiv: "3",
                  })
                }
                className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
              >
                자사주 10%+ & 배당 3%+
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                PER 최대 (배 이하)
              </span>
              <input
                type="number"
                step="0.5"
                placeholder="예: 10"
                value={filters.maxPer}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, maxPer: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                PBR 최대 (배 이하)
              </span>
              <input
                type="number"
                step="0.1"
                placeholder="예: 0.85"
                value={filters.maxPbr}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, maxPbr: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                ROE 최소 (% 이상)
              </span>
              <input
                type="number"
                step="1"
                placeholder="예: 10"
                value={filters.minRoe}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minRoe: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                배당률 최소 (% 이상)
              </span>
              <input
                type="number"
                step="0.5"
                placeholder="예: 4"
                value={filters.minDiv}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minDiv: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                자사주 최소 (% 이상)
              </span>
              <input
                type="number"
                step="1"
                placeholder="예: 10"
                value={filters.minTreasury}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minTreasury: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-semibold text-slate-600">
                상반기 이익 (% 이상)
              </span>
              <input
                type="number"
                step="5"
                placeholder="예: 15"
                value={filters.minOpGrowth}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, minOpGrowth: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </label>
          </div>
        </div>
      )}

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
                <th className="px-2.5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("opGrowthH1")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    상반기 이익 <SortIcon col="opGrowthH1" />
                  </button>
                </th>
                <th className="px-4 py-3">DART 팩트체크 요약</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedStocks.map((s) => (
                <tr key={s.ticker} className="transition hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-400">
                      {s.ticker} · {s.market} · {s.sector}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.tags.length > 0 ? (
                        s.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${TAG_STYLES[tag]}`}
                          >
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-300">-</span>
                      )}
                    </div>
                  </td>
                  <td className="px-2.5 py-3 text-right font-semibold tabular-nums text-slate-800">
                    {s.per > 0 ? `${s.per.toFixed(1)}배` : "-"}
                  </td>
                  <td className="px-2.5 py-3 text-right font-semibold tabular-nums text-slate-800">
                    {s.pbr > 0 ? `${s.pbr.toFixed(2)}배` : "-"}
                  </td>
                  <td
                    className={`px-2.5 py-3 text-right font-semibold tabular-nums ${
                      s.roe < 0 ? "text-red-500" : "text-slate-900"
                    }`}
                  >
                    {s.roe !== 0 ? `${s.roe.toFixed(1)}%` : "-"}
                  </td>
                  <td className="px-2.5 py-3 text-right font-bold tabular-nums text-brand-600">
                    {s.dividendYield > 0 ? `${s.dividendYield.toFixed(1)}%` : "-"}
                  </td>
                  <td className="px-2.5 py-3 text-right font-semibold tabular-nums text-emerald-700">
                    {s.treasuryRatio > 0 ? `${s.treasuryRatio.toFixed(1)}%` : "-"}
                  </td>
                  <td
                    className={`px-2.5 py-3 text-right font-semibold tabular-nums ${
                      s.opGrowthH1 > 0
                        ? "text-emerald-700"
                        : s.opGrowthH1 < 0
                        ? "text-red-500"
                        : "text-slate-400"
                    }`}
                  >
                    {s.opGrowthH1 !== 0
                      ? `${s.opGrowthH1 > 0 ? "+" : ""}${s.opGrowthH1.toFixed(1)}%`
                      : "-"}
                  </td>
                  <td className="max-w-xs px-4 py-3 text-xs leading-relaxed text-slate-600">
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
              {pagedStocks.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-sm text-slate-400"
                  >
                    조건에 일치하는 종목이 없습니다. 필터 조건을 완화해 보세요.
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
                ["opGrowthH1", "상반기이익"],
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

        {pagedStocks.map((s) => (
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

            <div className="mt-3 grid grid-cols-6 gap-1 rounded-lg bg-slate-50 p-2 text-center">
              <div>
                <div className="text-[10px] text-slate-400">PER</div>
                <div className="text-xs font-bold text-slate-800">
                  {s.per > 0 ? s.per.toFixed(1) : "-"}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">PBR</div>
                <div className="text-xs font-bold text-slate-800">
                  {s.pbr > 0 ? s.pbr.toFixed(2) : "-"}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">ROE</div>
                <div className="text-xs font-bold text-slate-900">
                  {s.roe !== 0 ? `${s.roe.toFixed(1)}%` : "-"}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">배당</div>
                <div className="text-xs font-bold text-brand-600">
                  {s.dividendYield > 0 ? `${s.dividendYield.toFixed(1)}%` : "-"}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">자사주</div>
                <div className="text-xs font-bold text-emerald-700">
                  {s.treasuryRatio > 0 ? `${s.treasuryRatio.toFixed(1)}%` : "-"}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">상반기</div>
                <div
                  className={`text-xs font-bold ${
                    s.opGrowthH1 > 0
                      ? "text-emerald-700"
                      : s.opGrowthH1 < 0
                      ? "text-red-500"
                      : "text-slate-400"
                  }`}
                >
                  {s.opGrowthH1 !== 0
                    ? `${s.opGrowthH1 > 0 ? "+" : ""}${s.opGrowthH1.toFixed(0)}%`
                    : "-"}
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

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          <span>
            전체{" "}
            <strong className="text-slate-900">
              {filteredStocks.length.toLocaleString("ko-KR")}
            </strong>
            개 중{" "}
            <strong>
              {((safePage - 1) * PAGE_SIZE + 1).toLocaleString("ko-KR")}–
              {Math.min(safePage * PAGE_SIZE, filteredStocks.length).toLocaleString(
                "ko-KR"
              )}
            </strong>{" "}
            표시 (페이지 {safePage} / {totalPages})
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              이전
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
