"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  calculateTaxSimulation,
  DEFAULT_TAX_INPUT,
  formatKRW,
  formatKRWShort,
  IsaType,
  SalaryBracket,
  TAX_CONSTANTS,
  TaxCalcInput,
} from "@/lib/taxCalculator";
import AdSlot from "@/components/AdSlot";

function NumberSliderField({
  id,
  label,
  helper,
  value,
  min,
  max,
  step,
  unit,
  displayMultiplier = 1,
  onChange,
}: {
  id: string;
  label: string;
  helper?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  displayMultiplier?: number;
  onChange: (val: number) => void;
}) {
  const displayVal = Math.round((value / displayMultiplier) * 100) / 100;

  const handleNumberChange = (raw: string) => {
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) {
      onChange(min);
      return;
    }
    const scaled = parsed * displayMultiplier;
    const clamped = Math.min(Math.max(scaled, min), max);
    onChange(clamped);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={id}
            type="number"
            min={min / displayMultiplier}
            max={max / displayMultiplier}
            step={step / displayMultiplier}
            value={displayVal}
            onChange={(e) => handleNumberChange(e.target.value)}
            className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-right text-sm font-bold text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <span className="min-w-[2.2rem] text-xs font-medium text-slate-500">
            {unit}
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fin-slider"
        aria-label={label}
      />
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span>
          {(min / displayMultiplier).toLocaleString("ko-KR")}
          {unit}
        </span>
        {helper && <span className="text-slate-500">{helper}</span>}
        <span>
          {(max / displayMultiplier).toLocaleString("ko-KR")}
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function TaxSimulator() {
  const [input, setInput] = useState<TaxCalcInput>(DEFAULT_TAX_INPUT);

  const result = useMemo(() => calculateTaxSimulation(input), [input]);

  const updateField = <K extends keyof TaxCalcInput>(
    key: K,
    val: TaxCalcInput[K]
  ) => {
    setInput((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input Control Panel */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-brand-500" />
              <h2 className="text-base font-bold text-slate-900">
                납입 조건 및 세율 설정
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setInput(DEFAULT_TAX_INPUT)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              기본값
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {/* 1. 총급여 구간 */}
            <div>
              <span className="block text-sm font-semibold text-slate-800">
                총급여 구간 (연금 세액공제율)
              </span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      value: "under_55m",
                      title: "5,500만 원 이하",
                      sub: "세액공제율 16.5%",
                    },
                    {
                      value: "over_55m",
                      title: "5,500만 원 초과",
                      sub: "세액공제율 13.2%",
                    },
                  ] as { value: SalaryBracket; title: string; sub: string }[]
                ).map((opt) => {
                  const active = input.salaryBracket === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("salaryBracket", opt.value)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition ${
                        active
                          ? "border-brand-500 bg-brand-50/70 ring-1 ring-brand-500"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`text-sm font-bold ${
                          active ? "text-brand-700" : "text-slate-800"
                        }`}
                      >
                        {opt.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 연금저축 */}
            <NumberSliderField
              id="pension-saving"
              label="연금저축 연간 납입액"
              helper="단독 공제 한도 600만 원"
              value={input.pensionSavingAnnual}
              min={0}
              max={TAX_CONSTANTS.PENSION_SAVING_MAX_DEDUCTIBLE}
              step={100_000}
              unit="만 원"
              displayMultiplier={10_000}
              onChange={(val) => updateField("pensionSavingAnnual", val)}
            />

            {/* 3. IRP */}
            <div className="space-y-2">
              <NumberSliderField
                id="irp-annual"
                label="IRP 추가 연간 납입액"
                helper="연금저축 합산 900만 원 한도"
                value={input.irpAnnual}
                min={0}
                max={TAX_CONSTANTS.PENSION_TOTAL_MAX_DEDUCTIBLE}
                step={100_000}
                unit="만 원"
                displayMultiplier={10_000}
                onChange={(val) => updateField("irpAnnual", val)}
              />
              {result.isPensionCapExceeded && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    연금저축 + IRP 합산 납입액이 공제 한도(900만 원)를 초과해{" "}
                    <strong>900만 원 한도 캡</strong>으로 자동 계산되었습니다.
                    (인정 IRP: {formatKRWShort(result.eligibleIrp)})
                  </span>
                </div>
              )}
            </div>

            {/* 4. ISA 납입액 + 유형 */}
            <div className="space-y-3 border-t border-slate-100 pt-5">
              <NumberSliderField
                id="isa-annual"
                label="ISA 연간 납입액"
                helper="연 2,000만 · 총 1억 원 한도"
                value={input.isaAnnual}
                min={0}
                max={TAX_CONSTANTS.ISA_ANNUAL_MAX}
                step={100_000}
                unit="만 원"
                displayMultiplier={10_000}
                onChange={(val) => updateField("isaAnnual", val)}
              />
              {result.isIsaLifetimeCapReached && (
                <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <span>
                    단일 ISA 계좌 법정 총 납입 한도(<strong>1억 원</strong>)
                    도달 시 추가 납입이 자동 중단되며, 이후 기존 잔액만 복리
                    운용됩니다. (누적 ISA 원금:{" "}
                    {formatKRWShort(result.totalIsaPrincipal)})
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      value: "general",
                      title: "ISA 일반형",
                      sub: "비과세 200만 원 · 초과 9.9%",
                    },
                    {
                      value: "low_income",
                      title: "ISA 서민형",
                      sub: "비과세 400만 원 · 초과 9.9%",
                    },
                  ] as { value: IsaType; title: string; sub: string }[]
                ).map((opt) => {
                  const active = input.isaType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("isaType", opt.value)}
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? "border-brand-500 bg-brand-50/70 ring-1 ring-brand-500"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`text-xs font-bold ${
                          active ? "text-brand-700" : "text-slate-800"
                        }`}
                      >
                        {opt.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {opt.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. 수익률 & 투자 기간 */}
            <div className="space-y-5 border-t border-slate-100 pt-5">
              <NumberSliderField
                id="return-rate"
                label="예상 연평균 수익률"
                helper="복리 기준"
                value={input.annualReturnRate}
                min={1}
                max={12}
                step={0.5}
                unit="%"
                onChange={(val) => updateField("annualReturnRate", val)}
              />
              <NumberSliderField
                id="invest-years"
                label="투자 기간"
                helper="장기 복리 시뮬레이션"
                value={input.years}
                min={3}
                max={20}
                step={1}
                unit="년"
                onChange={(val) => updateField("years", val)}
              />
            </div>
          </div>
        </section>

        {/* Right: Real-time Results & Chart */}
        <section className="flex flex-col gap-6 lg:col-span-7">
          {/* Hero Highlight: 올해 연말정산 예상 환급액 */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-brand-900 to-brand-700 p-6 text-white shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
                <Sparkles className="h-3.5 w-3.5" />
                올해 연말정산 예상 환급액 (지방소득세 포함)
              </span>
              <span className="text-xs text-blue-200">
                공제 인정 {formatKRWShort(result.eligiblePensionTotal)} ×{" "}
                {(result.taxCreditRate * 100).toFixed(1)}%
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {formatKRW(result.annualTaxRefund)}
              </p>
              <div className="text-right text-xs text-blue-100">
                <div>
                  연간 총 납입액{" "}
                  <strong className="text-white">
                    {formatKRWShort(
                      input.pensionSavingAnnual +
                        input.irpAnnual +
                        input.isaAnnual
                    )}
                  </strong>
                </div>
                <div className="mt-0.5 text-blue-200">
                  {input.years}년 누적 원금{" "}
                  {formatKRWShort(result.totalPrincipal)}
                </div>
              </div>
            </div>
          </div>

          {/* 3 Summary Cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500">
                연말정산 환급 누적액 ({input.years}년)
              </p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                +{formatKRWShort(result.totalTaxRefund)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {formatKRW(result.totalTaxRefund)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500">
                세후 운용 자산 차이 (연금세 5.5% 반영)
              </p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">
                {result.taxDeferralAndExemptionGain >= 0 ? "+" : ""}
                {formatKRWShort(result.taxDeferralAndExemptionGain)}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                공제 원금·수익 연금세 5.5% 차감 후 비교
              </p>
            </div>

            <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-4 shadow-sm">
              <p className="text-xs font-bold text-brand-700">
                최종 세후 총 이득 ({input.years}년)
              </p>
              <p className="mt-2 text-xl font-extrabold text-brand-600">
                +{formatKRWShort(result.totalNetBenefit)}
              </p>
              <p className="mt-1 text-[11px] font-medium text-brand-700/80">
                {formatKRW(result.totalNetBenefit)}
              </p>
            </div>
          </div>

          {/* Recharts Comparison Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <TrendingUp className="h-5 w-5 text-brand-500" />
                  일반 과세 계좌 vs 절세 계좌 {input.years}년 세후 수령액 비교
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  연평균 수익률 {input.annualReturnRate}% · 일반 계좌 배당소득세
                  15.4% 매년 과세 vs 절세 계좌 과세이연·비과세(환급액 포함)
                </p>
              </div>
              <div className="text-right text-xs">
                <div className="font-semibold text-brand-600">
                  절세 계좌: {formatKRWShort(result.finalTaxAdvantagedTotal)}
                </div>
                <div className="text-slate-500">
                  일반 계좌: {formatKRWShort(result.finalTaxableAmount)}
                </div>
              </div>
            </div>

            <div className="mt-5 h-[310px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={result.yearlyData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="taxAdvGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#1a73e8"
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="95%"
                        stopColor="#1a73e8"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                    <linearGradient
                      id="taxableGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#64748b"
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="95%"
                        stopColor="#64748b"
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    axisLine={{ stroke: "#cbd5e1" }}
                  />
                  <YAxis
                    tickFormatter={(v: number) =>
                      v >= 100_000_000
                        ? `${(v / 100_000_000).toFixed(1)}억`
                        : `${Math.round(v / 10_000).toLocaleString()}만`
                    }
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={{ stroke: "#cbd5e1" }}
                    width={58}
                  />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      formatKRW(value),
                      name,
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: 8 }} />
                  <Area
                    type="monotone"
                    dataKey="taxAdvantagedTotal"
                    name="절세 계좌 (세후 수령액 + 환급액)"
                    stroke="#1a73e8"
                    strokeWidth={2.5}
                    fill="url(#taxAdvGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="taxableAccount"
                    name="일반 과세 계좌 (15.4% 세후)"
                    stroke="#64748b"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    fill="url(#taxableGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cross-Traffic CTA to Screener */}
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600">
                <CheckCircle2 className="h-4 w-4" />
                절세 계좌 실전 운용 연결
              </div>
              <h3 className="text-base font-bold text-slate-900">
                이 절세 계좌에 담기 좋은 배당·자사주 통과 종목 보기
              </h3>
              <p className="text-xs text-slate-500">
                DART 공시 재무제표 기반으로 고배당·자사주 10%+·반도체 소부장
                통과 종목을 바로 확인해 보세요.
              </p>
            </div>
            <Link
              href="/screener"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-600"
            >
              종목 스크리너 보기
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>

      {/* AdSlot Placeholder below simulator results */}
      <AdSlot
        slotId="tax-calc-result-bottom"
        label="절세 계산기 결과 하단 제휴 배너 슬롯"
      />
    </div>
  );
}
