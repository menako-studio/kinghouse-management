import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  change?: string
  trend?: "up" | "down" | "neutral"
  period?: string
  icon: LucideIcon
  subtitle?: string
}

export function StatCard({
  title,
  value,
  change,
  trend = "up",
  period = "vs previous month",
  icon: Icon,
  subtitle,
}: StatCardProps) {
  return (
    <div className="group rounded-3xl border border-border-subtle bg-white p-6 sm:p-7 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.03)] hover:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col justify-between">
      {/* Top Subtle Ambient Gold Sheen */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-brand-gold/[0.08] to-transparent rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />

      <div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-mute">
            {title}
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-canvas border border-border-subtle text-ink group-hover:bg-ink group-hover:text-brand-gold-light transition-colors duration-300 shadow-xs">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-mute font-sans font-light">{subtitle}</p>
          )}
        </div>
      </div>

      {change && (
        <div className="flex items-center space-x-2 mt-5 pt-3.5 border-t border-canvas text-xs">
          {trend === "up" ? (
            <span className="inline-flex items-center space-x-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full text-xs">
              <TrendingUp className="h-3 w-3" />
              <span>{change}</span>
            </span>
          ) : (
            <span className="inline-flex items-center space-x-1 font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 px-2 py-0.5 rounded-full text-xs">
              <TrendingDown className="h-3 w-3" />
              <span>{change}</span>
            </span>
          )}
          <span className="text-nakula-khaki-dark text-xs truncate">{period}</span>
        </div>
      )}
    </div>
  )
}
