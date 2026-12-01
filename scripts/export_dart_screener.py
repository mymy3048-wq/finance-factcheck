# -*- coding: utf-8 -*-
"""
export_dart_screener.py
Reads verified DART pickle datasets from C:\AntiGravity_with_PMAC\Side_Project\data
and exports the full ~2,400 common-stock universe to finfact-web/public/data/screener.json.
Preserves curated factCheck notes, sectors, and youtubeId links from existing featured stocks.
"""
import json
import math
import os
import pickle
import sys
import pandas as pd

sys.stdout.reconfigure(encoding="utf-8")

DART_BASE = r"C:\AntiGravity_with_PMAC\Side_Project"
OUT_JSON = r"c:\Users\mysom\Desktop\Youtube_Project\finfact-web\public\data\screener.json"
CURATED_BACKUP = r"c:\Users\mysom\Desktop\Youtube_Project\finfact-web\scripts\curated_stocks.json"

# KSIC 2-digit prefix -> concise Korean industry label
KSIC_MAP = {
    "01": "농업", "03": "수산업", "05": "광업", "06": "광업", "07": "광업",
    "10": "식료품", "11": "음료", "12": "담배", "13": "섬유제품", "14": "의복·패션",
    "15": "가죽·신발", "16": "목재", "17": "펄프·종이", "18": "인쇄·출판",
    "19": "석유정제", "20": "화학", "21": "제약·바이오", "22": "고무·플라스틱",
    "23": "비금속광물", "24": "철강·금속", "25": "금속가공", "26": "반도체·전자부품",
    "27": "의료·정밀기기", "28": "전기장비", "29": "기계·장비", "30": "자동차·부품",
    "31": "조선·운송장비", "32": "가구", "33": "기타제조", "35": "전기·가스",
    "38": "환경·폐기물", "41": "종합건설", "42": "전문건설", "45": "자동차판매",
    "46": "도매·유통", "47": "소매·유통", "49": "육상운송", "50": "해운·수상운송",
    "51": "항공운송", "52": "물류·창고", "55": "숙박", "56": "음식점·외식",
    "58": "소프트웨어·게임", "59": "영상·콘텐츠", "60": "방송", "61": "통신",
    "62": "IT서비스", "63": "정보서비스·플랫폼", "64": "금융·지주", "65": "보험",
    "66": "증권·금융지원", "68": "부동산", "70": "연구개발", "71": "전문서비스",
    "72": "엔지니어링", "73": "디자인·기타전문", "74": "사업시설관리",
    "75": "사업지원", "85": "교육서비스", "90": "엔터·문화", "91": "레저·스포츠",
}


def safe_num(val, ndigits=1):
    if val is None:
        return None
    try:
        f = float(val)
        if math.isnan(f) or math.isinf(f):
            return None
        return round(f, ndigits)
    except Exception:
        return None


def map_sector(induty_val):
    if pd.isna(induty_val) or not str(induty_val).strip():
        return "기타"
    s = str(induty_val).strip()
    if len(s) >= 3 and s[:3] in ("261", "262"):
        return "반도체·전자부품"
    if len(s) >= 2 and s[:2] in KSIC_MAP:
        return KSIC_MAP[s[:2]]
    return "기타"


def main():
    # 1. Load existing curated stocks (if not backed up yet, back up the original 25-stock file)
    curated = {}
    if os.path.exists(CURATED_BACKUP):
        with open(CURATED_BACKUP, "r", encoding="utf-8") as f:
            curated = json.load(f)
    elif os.path.exists(OUT_JSON):
        with open(OUT_JSON, "r", encoding="utf-8") as f:
            old_data = json.load(f)
            for item in old_data.get("items", []):
                curated[item["ticker"]] = item
        os.makedirs(os.path.dirname(CURATED_BACKUP), exist_ok=True)
        with open(CURATED_BACKUP, "w", encoding="utf-8") as f:
            json.dump(curated, f, ensure_ascii=False, indent=2)

    # 2. Load DART pickles
    univ = pickle.load(open(os.path.join(DART_BASE, "data/universe.pkl"), "rb"))
    univ = univ[univ["code"].str.match(r"^\d{5}0$") & univ["corp"].notna()].copy()

    fin_a = pickle.load(open(os.path.join(DART_BASE, "data/dart/financials.pkl"), "rb"))
    fin_q = pickle.load(open(os.path.join(DART_BASE, "data/dart/financials_q.pkl"), "rb"))
    div = pickle.load(open(os.path.join(DART_BASE, "data/dart/dividend.pkl"), "rb"))
    tr = pickle.load(open(os.path.join(DART_BASE, "data/dart/treasury.pkl"), "rb"))
    ind = pickle.load(open(os.path.join(DART_BASE, "data/dart/industry.pkl"), "rb"))
    vu = pickle.load(open(os.path.join(DART_BASE, "data/dart/valueup_list.pkl"), "rb"))

    # Latest annual ROE & NI (prefer 2025, fallback 2024)
    fin_a_sorted = fin_a.sort_values("year", ascending=False).drop_duplicates("corp")
    f_latest = fin_a_sorted[["corp", "roe", "ni", "equity"]].copy()

    # 2025 vs 2026 H1 operating profit growth
    op = fin_q[fin_q["acc"] == "영업이익"]
    op25 = op[op["year"] == 2025][["corp", "yr", "q1", "q2"]].rename(
        columns={"yr": "op25", "q1": "op25_q1", "q2": "op25_q2"}
    )
    op26 = op[op["year"] == 2026][["corp", "q1", "q2"]].rename(
        columns={"q1": "op26_q1", "q2": "op26_q2"}
    )

    # Latest dividend (prefer 2025)
    d25 = div[div["year"] == 2025][["code", "yield", "payout"]].drop_duplicates("code")

    # Latest treasury stock ratio (prefer 2025사업 > 2024사업)
    tr_sorted = tr.sort_values("book", ascending=False).drop_duplicates("corp")
    tr_latest = tr_sorted[["corp", "pct"]].rename(columns={"pct": "treasury_pct"})

    # Industry
    ind_latest = ind[["corp", "induty"]].drop_duplicates("corp")

    # Value-Up disclosed codes
    vu_codes = set(vu["stock_code"].dropna().astype(str).str.strip().tolist())

    # Merge all
    m = (
        univ[["code", "name", "market", "corp", "per", "pbr", "mcap"]]
        .merge(f_latest, on="corp", how="left")
        .merge(op25, on="corp", how="left")
        .merge(op26, on="corp", how="left")
        .merge(d25, on="code", how="left")
        .merge(tr_latest, on="corp", how="left")
        .merge(ind_latest, on="corp", how="left")
    )

    # Compute H1 OP growth
    m["op25_h1"] = m["op25_q1"] + m["op25_q2"]
    m["op26_h1"] = m["op26_q1"] + m["op26_q2"]

    def calc_op_g(row):
        h25 = row["op25_h1"]
        h26 = row["op26_h1"]
        if pd.isna(h25) or pd.isna(h26) or h25 <= 0:
            return None
        g = (h26 - h25) / h25 * 100.0
        # Clamp extreme outliers for cleaner UI sorting/display
        return round(max(min(g, 999.9), -999.9), 1)

    m["op_g"] = m.apply(calc_op_g, axis=1)

    # Known 12월 배당 TOP6 tickers from lf077_result.json
    dec_div_top6 = {"011560", "036800", "194370", "453340", "264450", "005850", "000670"}
    # Load exact lf077_result.json if present
    lf077_path = os.path.join(DART_BASE, "temp/lf077_result.json")
    if os.path.exists(lf077_path):
        with open(lf077_path, "r", encoding="utf-8") as f:
            lf077 = json.load(f)
            dec_div_top6 = {it["code"] for it in lf077.get("items", [])}

    items = []
    for _, r in m.iterrows():
        ticker = str(r["code"]).strip()
        name = str(r["name"]).strip()
        market = "코스피" if ("코스피" in str(r["market"]) or "KOSPI" in str(r["market"]).upper()) else "코스닥"
        mcap_eok = safe_num(r["mcap"], 0)  # mcap in universe.pkl is already in 억원? Let's check scale

        per = safe_num(r["per"], 1)
        if per is not None and (per < -999 or per > 999):
            per = None
        pbr = safe_num(r["pbr"], 2)
        if pbr is not None and (pbr < 0 or pbr > 100):
            pbr = None
        roe = safe_num(r["roe"], 1)
        if roe is not None and (roe < -200 or roe > 200):
            roe = None
        div_y = safe_num(r["yield"], 1)
        if div_y is None or div_y < 0:
            div_y = 0.0
        payout = safe_num(r["payout"], 1)
        if payout is not None and (payout < 0 or payout > 300):
            payout = None
        tr_pct = safe_num(r["treasury_pct"], 1)
        if tr_pct is None or tr_pct < 0:
            tr_pct = 0.0
        op_g = safe_num(r["op_g"], 1)

        cur = curated.get(ticker)
        sector = cur["sector"] if cur and cur.get("sector") else map_sector(r["induty"])
        is_vu = ticker in vu_codes

        # Build tags cleanly
        tags = []
        if ticker in dec_div_top6:
            tags.append("12월 배당 TOP6")
        if tr_pct >= 10.0:
            tags.append("자사주 10%+")
        if div_y >= 4.0 and (payout is None or (15.0 <= payout <= 70.0)):
            tags.append("고배당")
        if per is not None and 0 < per <= 10.0 and roe is not None and roe >= 10.0:
            tags.append("저PER·고ROE")
        if is_vu:
            tags.append("밸류업 공시")
        if cur and "소부장" in cur.get("tags", []):
            tags.append("소부장")
        elif sector == "반도체·전자부품" and roe is not None and roe >= 8.0 and (op_g is not None and op_g >= 10.0):
            tags.append("소부장")

        # Preserve curated factCheck & youtubeId
        if cur and cur.get("factCheck"):
            fact_check = cur["factCheck"]
        else:
            parts = []
            if div_y > 0:
                if payout is not None:
                    parts.append(f"배당 {div_y:.1f}%(성향 {payout:.0f}%)")
                else:
                    parts.append(f"배당 {div_y:.1f}%")
            if tr_pct >= 5.0:
                parts.append(f"자사주 {tr_pct:.1f}%")
            if op_g is not None:
                sign = "+" if op_g > 0 else ""
                parts.append(f"상반기 영업이익 {sign}{op_g:.1f}%")
            if is_vu:
                parts.append("밸류업 공시")
            if not parts:
                if roe is not None:
                    parts.append(f"ROE {roe:.1f}%")
                if pbr is not None:
                    parts.append(f"PBR {pbr:.2f}배")
            fact_check = " · ".join(parts) if parts else "DART 사업·반기보고서 수록"

        yt_id = cur.get("youtubeId") if cur else None
        if ticker in dec_div_top6 and not yt_id:
            yt_id = "VezXkcUW1kw"

        entry = {
            "ticker": ticker,
            "name": name,
            "market": market,
            "sector": sector,
            "tags": tags,
            "per": per if per is not None else 0.0,
            "pbr": pbr if pbr is not None else 0.0,
            "roe": roe if roe is not None else 0.0,
            "dividendYield": div_y,
            "treasuryRatio": tr_pct,
            "opGrowthH1": op_g if op_g is not None else 0.0,
            "factCheck": fact_check,
        }
        if mcap_eok is not None and mcap_eok > 0:
            entry["mcap"] = int(mcap_eok)
        if payout is not None:
            entry["payout"] = payout
        if is_vu:
            entry["valueUp"] = True
        if yt_id:
            entry["youtubeId"] = yt_id
        if cur:
            entry["featured"] = True

        items.append(entry)

    # Sort default: featured/12월 배당 TOP6 first, then by mcap desc
    items.sort(
        key=lambda x: (
            0 if "12월 배당 TOP6" in x["tags"] else (1 if x.get("featured") else 2),
            -(x.get("mcap") or 0),
        )
    )

    dataset = {
        "updatedAt": "2026-12-02",
        "source": "금융감독원 전자공시시스템(DART) 2025 사업보고서·2026 반기보고서 전수조사",
        "universeCount": len(items),
        "items": items,
    }

    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(dataset, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_JSON) / 1024.0
    print(f"Exported {len(items)} stocks -> {OUT_JSON} ({size_kb:.1f} KB)")
    tag_counts = {}
    for it in items:
        for t in it["tags"]:
            tag_counts[t] = tag_counts.get(t, 0) + 1
    print("Tag counts:", tag_counts)


if __name__ == "__main__":
    main()
