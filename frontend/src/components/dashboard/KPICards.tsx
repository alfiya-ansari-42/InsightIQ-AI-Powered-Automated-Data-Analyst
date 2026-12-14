
import {
  Banknote,
  Package,
  TrendingUp,
  Percent,
  Database,
} from "lucide-react"

import type { KPI } from "../../types/dashboard"

const styles = [
  {
    icon: Banknote,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
    accent: "border-t-emerald-500",
  },
  {
    icon: Package,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
    accent: "border-t-blue-500",
  },
  {
    icon: TrendingUp,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-50",
    accent: "border-t-violet-500",
  },
  {
    icon: Percent,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-50",
    accent: "border-t-amber-500",
  },
  {
    icon: Database,
    iconColor: "text-cyan-600",
    iconBg: "bg-cyan-50",
    accent: "border-t-cyan-500",
  },
]

function formatValue(value: number | string, unit?: string) {
  if (typeof value !== "number") {
    return `${value}${unit ? ` ${unit}` : ""}`
  }

  if (unit === "%") {
    return `${value.toFixed(2)}%`
  }

  if (unit === "EUR" || unit === "€") {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 2,
    }).format(value)
  }

  return (
    new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(value) + (unit ? ` ${unit}` : "")
  )
}

interface KPICardsProps {
  kpis: KPI[]
}

export default function KPICards({ kpis }: KPICardsProps) {
  return (
    <div
      className="w-full"
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
        gap: "12px",
      }}
    >
      {kpis.slice(0, 5).map((kpi, index) => {
        const style = styles[index]
        const Icon = style.icon

        return (
          <div
            key={`${kpi.name}-${index}`}
            className={`
              group flex min-w-0 min-h-[125px]
              flex-col items-center justify-center
              rounded-xl border border-slate-200
              border-t-[3px] ${style.accent}
              bg-white px-2 py-3 text-center
              shadow-sm transition-all duration-200
              hover:-translate-y-0.5 hover:shadow-md
            `}
          >
            <div
              className={`
                mb-2 flex h-9 w-9 shrink-0
                items-center justify-center rounded-lg
                ${style.iconBg}
              `}
            >
              <Icon className={`h-4 w-4 ${style.iconColor}`} />
            </div>

            <p className="w-full text-xs font-semibold leading-5 text-slate-500">
              {kpi.name}
            </p>

            <h3 className="mt-1 w-full whitespace-normal break-words text-lg font-bold leading-6 tracking-tight text-slate-900">
              {formatValue(kpi.value, kpi.unit)}
            </h3>
          </div>
        )
      })}
    </div>
  )
}
