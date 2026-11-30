interface AdSlotProps {
  /** 슬롯 식별자 (예: 'tax-calc-result-bottom', 'screener-top-banner') */
  slotId: string;
  /** 접근성 레이블 */
  label?: string;
  /**
   * 실제 Google AdSense 승인 및 퍼블리셔 ID 연동 전에는 false로 유지해
   * 심사 시 빈 플레이스홀더 박스가 노출되지 않도록 합니다.
   */
  enabled?: boolean;
}

export default function AdSlot({
  slotId,
  label = "광고 영역",
  enabled = false,
}: AdSlotProps) {
  if (!enabled) {
    return null;
  }

  return (
    <aside
      data-ad-slot={slotId}
      aria-label={label}
      className="my-6 min-h-[90px] w-full overflow-hidden rounded-lg bg-slate-50"
    >
      {/*
        [Google AdSense 활성화 시 아래 코드 주석 해제]
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      */}
    </aside>
  );
}
