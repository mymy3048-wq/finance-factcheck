/**
 * 금융팩트체크 — 한국 세법 기반 연금저축·IRP·ISA 절세 & 장기 복리 시뮬레이터 (순수 함수)
 *
 * 세법 기준 (현행 소득세법 및 조세특례제한법):
 * 1. 연금계좌 세액공제율:
 *    - 총급여 5,500만 원 이하 (종합소득금액 4,500만 원 이하): 16.5% (지방소득세 포함)
 *    - 총급여 5,500만 원 초과: 13.2% (지방소득세 포함)
 * 2. 연금계좌 세액공제 납입 한도:
 *    - 연금저축 단독: 연 600만 원 한도
 *    - 연금저축 + IRP 합산: 연 900만 원 한도 (자동 캡 적용)
 * 3. ISA 과세 특례 (중개형 단일 계좌 기준):
 *    - 연간 납입 한도: 2,000만 원 / 총 누적 납입 한도: 1억 원 (자동 캡 적용)
 *    - 일반형: 순수익 200만 원까지 비과세, 초과분 9.9% 분리과세
 *    - 서민형(총급여 5,000만 원 이하 등): 순수익 400만 원까지 비과세, 초과분 9.9% 분리과세
 * 4. 일반 과세 계좌 비교 모델:
 *    - 절세 계좌와 동일한 연도별 납입 원금 투입, 배당/이자소득세 15.4% 매년 원천징수 후 재투자 가정
 * 5. 연금계좌 연금 수령 시 과세 (소득세법 제20조의3):
 *    - 운용 기간 중 과세이연(0%) 복리 성장
 *    - 만 55세 이후 연금 수령 시 '세액공제 받은 원금 + 운용 수익' 전체에 저율 연금소득세 5.5% 적용
 *    - 세액공제 미인정 초과 납입 원금은 인출 시 비과세 처리
 */

export type SalaryBracket = "under_55m" | "over_55m";
export type IsaType = "general" | "low_income";

export interface TaxCalcInput {
  /** 총급여 구간: 'under_55m' (5,500만 원 이하, 16.5%) | 'over_55m' (5,500만 원 초과, 13.2%) */
  salaryBracket: SalaryBracket;
  /** 연금저축 연간 납입액 (원, 0 ~ 6,000,000) */
  pensionSavingAnnual: number;
  /** IRP 연간 추가 납입액 (원, 0 ~ 9,000,000) */
  irpAnnual: number;
  /** ISA 연간 납입액 (원, 0 ~ 20,000,000) */
  isaAnnual: number;
  /** ISA 유형: 'general' (비과세 200만 원) | 'low_income' (비과세 400만 원) */
  isaType: IsaType;
  /** 예상 연평균 수익률 (%, 1 ~ 12) */
  annualReturnRate: number;
  /** 투자 기간 (년, 3 ~ 20) */
  years: number;
}

export interface YearlySimulationPoint {
  year: number;
  label: string;
  /** 누적 납입 원금 (ISA 1억 한도 반영) */
  principal: number;
  /** 일반 과세 계좌 세후 평가액 (배당소득세 15.4% 적용) */
  taxableAccount: number;
  /** 절세 계좌 세후 최종 수령액 (절세 계좌 세후 평가액 + 누적 연말정산 환급액) */
  taxAdvantagedTotal: number;
  /** 절세 계좌 세후 순수 평가액 (환급액 제외, 연금소득세 5.5% 반영) */
  taxAdvantagedAssetOnly: number;
  /** 누적 연말정산 환급액 */
  cumulativeTaxRefund: number;
  /** 누적 최종 세후 이득 (절세 계좌 총액 - 일반 계좌 세후액) */
  cumulativeNetBenefit: number;
}

export interface TaxCalcResult {
  /** 적용 세액공제율 (0.165 또는 0.132) */
  taxCreditRate: number;
  /** 세액공제 인정 연금저축 납입액 (최대 600만 원 캡) */
  eligiblePensionSaving: number;
  /** 세액공제 인정 IRP 납입액 (합산 900만 원 캡 잔여분) */
  eligibleIrp: number;
  /** 세액공제 인정 총 연금계좌 납입액 (최대 900만 원 캡) */
  eligiblePensionTotal: number;
  /** 연금저축 + IRP 입력 합계가 900만 원 공제 한도를 초과했는지 여부 */
  isPensionCapExceeded: boolean;
  /** ISA 총 누적 납입액이 법정 단일 계좌 상한(1억 원)에 도달해 추가 납입이 제한되었는지 여부 */
  isIsaLifetimeCapReached: boolean;
  /** 투자 기간 내 실제 ISA 누적 납입 원금 (최대 1억 원) */
  totalIsaPrincipal: number;
  /** 올해 연말정산 예상 환급액 (원) */
  annualTaxRefund: number;
  /** 투자 기간 총 납입 원금 (ISA 1억 한도 반영) */
  totalPrincipal: number;
  /** 일반 과세 계좌 최종 세후 수령액 */
  finalTaxableAmount: number;
  /** 절세 계좌 최종 세후 순수 평가액 (환급액 제외, 연금소득세 5.5% 반영) */
  finalTaxAdvantagedAssetOnly: number;
  /** 절세 계좌 최종 세후 수령액 (누적 환급액 포함) */
  finalTaxAdvantagedTotal: number;
  /** 요약 1: 연말정산 환급 누적액 */
  totalTaxRefund: number;
  /** 요약 2: 과세이연·비과세 운용 세후 자산 차이 (연금소득세 5.5% 차감 후) */
  taxDeferralAndExemptionGain: number;
  /** 요약 3: 최종 세후 총 이득 */
  totalNetBenefit: number;
  /** ISA 비과세 한도 적용액 */
  isaTaxFreeLimit: number;
  /** 연도별 추이 데이터 (Recharts용) */
  yearlyData: YearlySimulationPoint[];
}

export const TAX_CONSTANTS = {
  PENSION_SAVING_MAX_DEDUCTIBLE: 6_000_000,
  PENSION_TOTAL_MAX_DEDUCTIBLE: 9_000_000,
  ISA_ANNUAL_MAX: 20_000_000,
  ISA_LIFETIME_MAX: 100_000_000,
  CREDIT_RATE_UNDER_55M: 0.165,
  CREDIT_RATE_OVER_55M: 0.132,
  GENERAL_DIVIDEND_TAX_RATE: 0.154,
  PENSION_INCOME_TAX_RATE: 0.055,
  ISA_SEPARATE_TAX_RATE: 0.099,
  ISA_TAX_FREE_GENERAL: 2_000_000,
  ISA_TAX_FREE_LOW_INCOME: 4_000_000,
} as const;

export const DEFAULT_TAX_INPUT: TaxCalcInput = {
  salaryBracket: "under_55m",
  pensionSavingAnnual: 6_000_000,
  irpAnnual: 3_000_000,
  isaAnnual: 10_000_000,
  isaType: "general",
  annualReturnRate: 6,
  years: 10,
};

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(Math.max(val, min), max);
}

/**
 * 총급여 금액(원)으로 구간을 판별하는 헬퍼 (경계값 5,500만 원 포함 이하는 16.5%)
 */
export function resolveSalaryBracket(annualSalaryWon: number): SalaryBracket {
  return annualSalaryWon <= 55_000_000 ? "under_55m" : "over_55m";
}

/**
 * 연금저축·IRP·ISA 절세 및 장기 투자 실측 시뮬레이션 계산 (순수 함수)
 */
export function calculateTaxSimulation(rawInput: TaxCalcInput): TaxCalcResult {
  const pensionSavingAnnual = clamp(
    Math.round(rawInput.pensionSavingAnnual),
    0,
    TAX_CONSTANTS.PENSION_SAVING_MAX_DEDUCTIBLE
  );
  const irpAnnual = clamp(
    Math.round(rawInput.irpAnnual),
    0,
    TAX_CONSTANTS.PENSION_TOTAL_MAX_DEDUCTIBLE
  );
  const isaAnnual = clamp(
    Math.round(rawInput.isaAnnual),
    0,
    TAX_CONSTANTS.ISA_ANNUAL_MAX
  );
  const annualReturnRate = clamp(rawInput.annualReturnRate, 1, 12);
  const years = clamp(Math.round(rawInput.years), 3, 20);

  // 1. 세액공제율 및 한도 캡 계산
  const taxCreditRate =
    rawInput.salaryBracket === "under_55m"
      ? TAX_CONSTANTS.CREDIT_RATE_UNDER_55M
      : TAX_CONSTANTS.CREDIT_RATE_OVER_55M;

  const eligiblePensionSaving = Math.min(
    pensionSavingAnnual,
    TAX_CONSTANTS.PENSION_SAVING_MAX_DEDUCTIBLE
  );
  const rawPensionSum = pensionSavingAnnual + irpAnnual;
  const eligiblePensionTotal = Math.min(
    eligiblePensionSaving + irpAnnual,
    TAX_CONSTANTS.PENSION_TOTAL_MAX_DEDUCTIBLE
  );
  const eligibleIrp = Math.max(0, eligiblePensionTotal - eligiblePensionSaving);
  const isPensionCapExceeded =
    rawPensionSum > TAX_CONSTANTS.PENSION_TOTAL_MAX_DEDUCTIBLE;

  const annualTaxRefund = Math.round(eligiblePensionTotal * taxCreditRate);

  const isaTaxFreeLimit =
    rawInput.isaType === "low_income"
      ? TAX_CONSTANTS.ISA_TAX_FREE_LOW_INCOME
      : TAX_CONSTANTS.ISA_TAX_FREE_GENERAL;

  // 2. 연도별 복리 시뮬레이션 (ISA 총 누적 1억 원 한도 + 동일 원금 비교)
  const r = annualReturnRate / 100;
  const rTaxable = r * (1 - TAX_CONSTANTS.GENERAL_DIVIDEND_TAX_RATE);

  const pensionAnnualTotal = pensionSavingAnnual + irpAnnual;
  const isIsaLifetimeCapReached =
    isaAnnual * years > TAX_CONSTANTS.ISA_LIFETIME_MAX;

  let taxableBalance = 0;
  let pensionGrossBalance = 0;
  let isaGrossBalance = 0;
  let cumulativePrincipal = 0;
  let cumulativeIsaPrincipal = 0;

  const yearlyData: YearlySimulationPoint[] = [];

  for (let y = 1; y <= years; y++) {
    // 단일 ISA 계좌 총 납입 한도(1억 원) 캡 적용
    const isaDepositThisYear = Math.min(
      isaAnnual,
      Math.max(0, TAX_CONSTANTS.ISA_LIFETIME_MAX - cumulativeIsaPrincipal)
    );
    const totalDepositThisYear = pensionAnnualTotal + isaDepositThisYear;

    cumulativeIsaPrincipal += isaDepositThisYear;
    cumulativePrincipal += totalDepositThisYear;
    const pensionPrincipal = pensionAnnualTotal * y;
    const deductiblePensionPrincipal = eligiblePensionTotal * y;

    // 매년 초 납입 가정 (기시불 복리)
    // 일반 과세 계좌: 절세 계좌와 동일한 연도별 납입액 투입, 매년 수익에 15.4% 과세 후 재투자
    taxableBalance = (taxableBalance + totalDepositThisYear) * (1 + rTaxable);

    // 연금 계좌(연금저축+IRP): 과세이연으로 전액 복리 성장
    pensionGrossBalance = (pensionGrossBalance + pensionAnnualTotal) * (1 + r);

    // ISA 계좌: 운용 중 비과세 복리 성장 (1억 원 도달 이후에는 기존 잔액만 복리 운용)
    isaGrossBalance = (isaGrossBalance + isaDepositThisYear) * (1 + r);

    // y년차 시점 연금 수령/만기 정산 가정:
    // 현행 소득세법상 연금소득세(5.5%)는 '세액공제 받은 원금 + 운용 수익' 전체에 부과
    // (세액공제를 받지 않은 초과 납입 원금은 인출 시 비과세)
    const pensionGrossProfit = Math.max(
      0,
      pensionGrossBalance - pensionPrincipal
    );
    const pensionTaxableBase = deductiblePensionPrincipal + pensionGrossProfit;
    const pensionNetBalance =
      pensionGrossBalance -
      pensionTaxableBase * TAX_CONSTANTS.PENSION_INCOME_TAX_RATE;

    const isaGrossProfit = Math.max(
      0,
      isaGrossBalance - cumulativeIsaPrincipal
    );
    const isaTaxableProfit = Math.max(0, isaGrossProfit - isaTaxFreeLimit);
    const isaTax = isaTaxableProfit * TAX_CONSTANTS.ISA_SEPARATE_TAX_RATE;
    const isaNetBalance = isaGrossBalance - isaTax;

    const taxAdvantagedAssetOnly = Math.round(
      pensionNetBalance + isaNetBalance
    );
    const cumulativeTaxRefund = annualTaxRefund * y;
    const taxAdvantagedTotal = taxAdvantagedAssetOnly + cumulativeTaxRefund;
    const taxableRounded = Math.round(taxableBalance);
    const cumulativeNetBenefit = taxAdvantagedTotal - taxableRounded;

    yearlyData.push({
      year: y,
      label: `${y}년차`,
      principal: cumulativePrincipal,
      taxableAccount: taxableRounded,
      taxAdvantagedTotal,
      taxAdvantagedAssetOnly,
      cumulativeTaxRefund,
      cumulativeNetBenefit,
    });
  }

  const lastPoint = yearlyData[yearlyData.length - 1];
  const totalPrincipal = lastPoint.principal;
  const finalTaxableAmount = lastPoint.taxableAccount;
  const finalTaxAdvantagedAssetOnly = lastPoint.taxAdvantagedAssetOnly;
  const finalTaxAdvantagedTotal = lastPoint.taxAdvantagedTotal;
  const totalTaxRefund = lastPoint.cumulativeTaxRefund;
  const taxDeferralAndExemptionGain =
    finalTaxAdvantagedAssetOnly - finalTaxableAmount;
  const totalNetBenefit = totalTaxRefund + taxDeferralAndExemptionGain;

  return {
    taxCreditRate,
    eligiblePensionSaving,
    eligibleIrp,
    eligiblePensionTotal,
    isPensionCapExceeded,
    isIsaLifetimeCapReached,
    totalIsaPrincipal: cumulativeIsaPrincipal,
    annualTaxRefund,
    totalPrincipal,
    finalTaxableAmount,
    finalTaxAdvantagedAssetOnly,
    finalTaxAdvantagedTotal,
    totalTaxRefund,
    taxDeferralAndExemptionGain,
    totalNetBenefit,
    isaTaxFreeLimit,
    yearlyData,
  };
}

/**
 * 원 단위 금액을 읽기 좋은 한국어 표기로 포맷 (예: 1,485,000원)
 */
export function formatKRW(amount: number): string {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}

/**
 * 만원 단위 축약 포맷 (차트 축/카드용, 예: 1억 2,340만 원 또는 450만 원)
 */
export function formatKRWShort(amount: number): string {
  const abs = Math.abs(Math.round(amount));
  const sign = amount < 0 ? "-" : "";
  if (abs >= 100_000_000) {
    const eok = Math.floor(abs / 100_000_000);
    const man = Math.round((abs % 100_000_000) / 10_000);
    if (man === 0) return `${sign}${eok}억 원`;
    return `${sign}${eok}억 ${man.toLocaleString("ko-KR")}만 원`;
  }
  if (abs >= 10_000) {
    const man = Math.round(abs / 10_000);
    return `${sign}${man.toLocaleString("ko-KR")}만 원`;
  }
  return `${sign}${abs.toLocaleString("ko-KR")}원`;
}
