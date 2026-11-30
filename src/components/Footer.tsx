import Link from "next/link";
import { YOUTUBE_CHANNEL_URL } from "@/lib/siteConfig";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-900 text-[10px] font-black text-white">
                FF
              </span>
              <span className="text-sm font-extrabold text-slate-900">
                금융팩트체크 (FinFact Check)
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              본 사이트에서 제공하는 연금·ISA 절세 시뮬레이션 및 상장사 재무
              스크리닝 데이터는 현행 소득세법·조세특례제한법과 금융감독원
              전자공시시스템(DART) 확정 공시를 기반으로 작성된 참고용 정보입니다.
              특정 금융상품이나 종목에 대한 매수·매도 권유가 아니며, 모든 투자
              및 세무 판단의 최종 책임은 이용자 본인에게 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-xs md:col-span-5">
            <div className="space-y-2">
              <p className="font-bold text-slate-900">리서치 메뉴</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link href="/tax-calc" className="hover:text-brand-600">
                    연금·ISA 절세 실측기
                  </Link>
                </li>
                <li>
                  <Link href="/screener" className="hover:text-brand-600">
                    상장사 팩트체크 스크리너
                  </Link>
                </li>
                <li>
                  <Link href="/notes" className="hover:text-brand-600">
                    데이터 팩트체크 노트
                  </Link>
                </li>
                <li>
                  <a
                    href={YOUTUBE_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brand-600"
                  >
                    유튜브 채널 (@finance_data_lab)
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <p className="font-bold text-slate-900">운영 및 정책</p>
              <ul className="space-y-1.5 text-slate-600">
                <li>
                  <Link href="/about" className="hover:text-brand-600">
                    소개 및 검증 원칙
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-brand-600">
                    개인정보처리방침
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-brand-600">
                    이용약관 · 면책 고지
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-brand-600">
                    문의 및 정정 요청
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-400">
          © {new Date().getFullYear()} 금융팩트체크 (FinFact Check). Data
          sourced from DART &amp; Korean Tax Law.
        </div>
      </div>
    </footer>
  );
}
