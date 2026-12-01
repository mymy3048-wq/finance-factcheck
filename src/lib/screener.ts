export type ScreenerTag =
  | "12월 배당 TOP6"
  | "자사주 10%+"
  | "고배당"
  | "저PER·고ROE"
  | "밸류업 공시"
  | "소부장";

export interface ScreenerStock {
  ticker: string;
  name: string;
  market: "코스피" | "코스닥";
  sector: string;
  tags: ScreenerTag[];
  per: number;
  pbr: number;
  roe: number;
  dividendYield: number;
  treasuryRatio: number;
  opGrowthH1: number;
  factCheck: string;
  mcap?: number;
  payout?: number;
  valueUp?: boolean;
  youtubeId?: string;
  featured?: boolean;
}

export interface ScreenerDataset {
  updatedAt: string;
  source: string;
  universeCount: number;
  items: ScreenerStock[];
}
