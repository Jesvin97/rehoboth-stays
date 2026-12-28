import { formatShort } from "@/lib/dates";
import { keptPercent, refundSchedule, type Tier } from "@/lib/cancellation";

/** The refund timeline for a stay, in days before check-in, with real dates. */
export function RefundTimeline({ checkIn, today, tiers }: { checkIn: string; today: string; tiers?: readonly Tier[] }) {
  const rows = refundSchedule(checkIn, today, tiers);
  const tone = (p: number) => (p >= 75 ? "border-accent" : p > 0 ? "border-gold" : "border-rust");
  return (
    <div className="grid grid-cols-1 gap-y-2" style={{ gridTemplateColumns: `repeat(${Math.min(rows.length, 4)}, minmax(0, 1fr))` }}>
      {rows.map((r) => (
        <div key={r.until} className={`border-t-[5px] py-3 pr-3 ${tone(r.percent)}`}>
          <div className="font-semibold">{r.percent > 0 ? `${r.percent}% refund` : "No refund"}</div>
          <div className="text-sm text-muted">
            {r.from ? `${formatShort(r.from)} to ${formatShort(r.until)}` : `Until ${formatShort(r.until)}`}
          </div>
          <div className="text-sm text-muted">{r.percent > 0 ? `${keptPercent(r.percent)}% is kept` : "Full amount is kept"}</div>
        </div>
      ))}
    </div>
  );
}
