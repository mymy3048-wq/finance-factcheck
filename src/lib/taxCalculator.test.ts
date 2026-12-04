import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateTaxSimulation,
  resolveSalaryBracket,
  DEFAULT_TAX_INPUT,
  TAX_CONSTANTS,
} from "./taxCalculator";

test("경계값 검증 1: 총급여 5,500만 원 정확히 경계(이하 16.5%, 초과 13.2%)", () => {
  assert.equal(resolveSalaryBracket(55_000_000), "under_55m");
  assert.equal(resolveSalaryBracket(55_000_001), "over_55m");
  assert.equal(resolveSalaryBracket(40_000_000), "under_55m");

  const under = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    salaryBracket: "under_55m",
    pensionSavingAnnual: 6_000_000,
    irpAnnual: 3_000_000,
  });
  assert.equal(under.taxCreditRate, 0.165);
  assert.equal(under.annualTaxRefund, 1_485_000); // 900만 * 16.5%

  const over = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    salaryBracket: "over_55m",
    pensionSavingAnnual: 6_000_000,
    irpAnnual: 3_000_000,
  });
  assert.equal(over.taxCreditRate, 0.132);
  assert.equal(over.annualTaxRefund, 1_188_000); // 900만 * 13.2%
});

test("경계값 검증 2: 연금저축 + IRP 합산 900만 원 초과 시 900만 원 캡 자동 적용", () => {
  const res = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    salaryBracket: "under_55m",
    pensionSavingAnnual: 6_000_000,
    irpAnnual: 7_000_000, // 합계 1,300만 원 -> 900만 원 캡 적용되어야 함
  });

  assert.equal(res.isPensionCapExceeded, true);
  assert.equal(res.eligiblePensionSaving, 6_000_000);
  assert.equal(res.eligibleIrp, 3_000_000);
  assert.equal(res.eligiblePensionTotal, 9_000_000);
  assert.equal(res.annualTaxRefund, 1_485_000);
});

test("경계값 검증 3: 연금저축 0원 + IRP 단독 900만 원 납입 시 전액 900만 원 공제 인정", () => {
  const res = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    salaryBracket: "over_55m",
    pensionSavingAnnual: 0,
    irpAnnual: 9_000_000,
  });

  assert.equal(res.isPensionCapExceeded, false);
  assert.equal(res.eligiblePensionSaving, 0);
  assert.equal(res.eligibleIrp, 9_000_000);
  assert.equal(res.eligiblePensionTotal, 9_000_000);
  assert.equal(res.annualTaxRefund, 1_188_000);
});

test("경계값 검증 4: ISA 서민형(400만 비과세)이 일반형(200만 비과세)보다 세후 수령액이 높거나 같음", () => {
  const general = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    pensionSavingAnnual: 0,
    irpAnnual: 0,
    isaAnnual: 10_000_000,
    isaType: "general",
    annualReturnRate: 8,
    years: 10,
  });

  const lowIncome = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    pensionSavingAnnual: 0,
    irpAnnual: 0,
    isaAnnual: 10_000_000,
    isaType: "low_income",
    annualReturnRate: 8,
    years: 10,
  });

  assert.equal(general.isaTaxFreeLimit, 2_000_000);
  assert.equal(lowIncome.isaTaxFreeLimit, 4_000_000);
  // 비과세 한도 차이 200만 원 * 분리과세율 9.9% = 198,000원 차이
  assert.equal(
    lowIncome.finalTaxAdvantagedAssetOnly - general.finalTaxAdvantagedAssetOnly,
    198_000
  );
});

test("세법 정밀 검증 5: 연금 수령 시 '세액공제 원금 + 운용 수익' 전체에 5.5% 연금소득세 적용", () => {
  const res = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    salaryBracket: "under_55m",
    pensionSavingAnnual: 6_000_000,
    irpAnnual: 3_000_000,
    isaAnnual: 0,
    annualReturnRate: 6,
    years: 10,
  });
  // 10년 기시불 900만 원 @ 6% 세전 잔액 직접 검산
  let gross = 0;
  for (let y = 1; y <= 10; y++) {
    gross = (gross + 9_000_000) * 1.06;
  }
  // 공제 원금(9,000만) + 수익(gross - 9,000만) = gross 전액이 5.5% 과세 대상
  const expectedNet = Math.round(gross * (1 - TAX_CONSTANTS.PENSION_INCOME_TAX_RATE));
  assert.equal(res.finalTaxAdvantagedAssetOnly, expectedNet);
});

test("세법 정밀 검증 6: ISA 단일 계좌 총 누적 납입한도 1억 원 자동 캡 적용", () => {
  const res = calculateTaxSimulation({
    ...DEFAULT_TAX_INPUT,
    pensionSavingAnnual: 0,
    irpAnnual: 0,
    isaAnnual: 20_000_000, // 연 2,000만 원 * 10년 -> 5년차에 1억 원 캡 도달해야 함
    years: 10,
  });
  assert.equal(res.isIsaLifetimeCapReached, true);
  assert.equal(res.totalIsaPrincipal, 100_000_000);
  assert.equal(res.totalPrincipal, 100_000_000);
});

test("장기 복리 일관성 7: 절세 계좌 최종 세후 수령액이 일반 과세 계좌보다 항상 크고, 3개 요약 합계가 일치", () => {
  const res = calculateTaxSimulation(DEFAULT_TAX_INPUT);
  assert.equal(res.yearlyData.length, DEFAULT_TAX_INPUT.years);
  assert.ok(res.finalTaxAdvantagedTotal > res.finalTaxableAmount);
  assert.equal(
    res.totalNetBenefit,
    res.totalTaxRefund + res.taxDeferralAndExemptionGain
  );
  assert.equal(
    res.totalNetBenefit,
    res.finalTaxAdvantagedTotal - res.finalTaxableAmount
  );
});
