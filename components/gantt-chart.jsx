"use client"
import { cn } from "@/lib/utils"

export default function GanttChart({ segments, total, height = 40, showTicks = true, className }) {
  const safeTotal = Math.max(total, 1)
  return (
    <div className={cn("w-full", className)}>
      <div
        className="relative w-full overflow-hidden rounded-md border bg-secondary"
        style={{ height }}
        role="img"
        aria-label="Gantt chart timeline"
      >
        {segments.map((s, i) => {
          const widthPct = ((s.end - s.start) / safeTotal) * 100
          const leftPct = (s.start / safeTotal) * 100
          return (
            <div
              key={i}
              className="absolute flex items-center justify-center text-xs font-medium"
              style={{
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                height: "100%",
                backgroundColor: s.color || "var(--color-chart-1)",
                color: "var(--color-primary-foreground)",
              }}
              title={`${s.label}: ${s.start}–${s.end}`}
              aria-label={`${s.label} from ${s.start} to ${s.end}`}
            >
              <span className="px-1">{s.label}</span>
            </div>
          )
        })}
      </div>
      {showTicks && (
        <div className="relative mt-2 h-5">
          {Array.from({ length: safeTotal + 1 }).map((_, t) => (
            <div
              key={t}
              className="absolute -translate-x-1/2 text-[10px] text-muted-foreground"
              style={{ left: `${(t / safeTotal) * 100}%` }}
            >
              |<div className="-mt-1">{t}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export { GanttChart }
