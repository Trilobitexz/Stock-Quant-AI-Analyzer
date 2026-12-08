import { AlertTriangle, Radio } from "lucide-react";

type MarketDataBadgeProps = {
  isFallback?: boolean;
  source?: string;
  label?: string;
  className?: string;
};

const sourceNames: Record<string, string> = {
  "yahoo-finance2": "Yahoo Finance",
  "google-finance": "Google Finance",
  "yahoo-news": "Yahoo 財經新聞",
  gemini: "Gemini 搜尋分析",
  "offline-template": "離線範本",
  synthetic: "模擬資料",
};

export default function MarketDataBadge({ isFallback = false, source, label, className = "" }: MarketDataBadgeProps) {
  const title = source ? `資料來源：${sourceNames[source] || source}` : undefined;
  return (
    <span
      title={title}
      role="status"
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${
        isFallback
          ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
          : "border-sky-500/25 bg-sky-500/10 text-sky-300"
      } ${className}`}
    >
      {isFallback ? <AlertTriangle className="h-3 w-3" /> : <Radio className="h-3 w-3" />}
      {label || (isFallback ? "備援／非即時" : "來源資料")}
    </span>
  );
}
