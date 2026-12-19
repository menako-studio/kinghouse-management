"use client"

import { useLocalization } from "@/lib/context/localization-context"
import "./events.css"

export type Day = "weekday" | "weekend"

/** Weekday / Weekend toggle with a sliding thumb (a radiogroup, arrow keys move between the two). */
export function DaySwitch({ value, onChange, label }: { value: Day; onChange: (d: Day) => void; label?: string }) {
  const { tc } = useLocalization()
  const days: [Day, string][] = [
    ["weekday", tc("Weekday")],
    ["weekend", tc("Weekend")],
  ]
  return (
    <div
      className="ev-seg"
      role="radiogroup"
      aria-label={label ?? tc("Day of week")}
      style={{ "--x": value === "weekend" ? 1 : 0 } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") onChange("weekday")
        if (e.key === "ArrowRight" || e.key === "ArrowDown") onChange("weekend")
      }}
    >
      {days.map(([id, text]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} tabIndex={value === id ? 0 : -1} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
      <i aria-hidden="true" />
    </div>
  )
}
