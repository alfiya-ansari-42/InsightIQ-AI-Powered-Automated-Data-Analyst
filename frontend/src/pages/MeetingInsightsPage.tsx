
import { useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"

import {
  RefreshCw,
  AlertCircle,
  Sparkles,
  TrendingUp,
  ShieldAlert,
  Lightbulb,
  MessageSquareText,
  FileText,
  CheckCircle2,
  Info,
  Download,
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  Search,
  ChevronRight,
  Check,
} from "lucide-react"

import { getDashboardData } from "../services/dashboardService"
import type { DashboardResponse } from "../types/dashboard"

interface MeetingInsightsPageProps {
  datasetId: string
  datasetName: string
}

type Insights = DashboardResponse["business_insights"]["insights"]
type InsightObject = Record<string, unknown>
type SheetId =
  | "overview"
  | "findings"
  | "assessment"
  | "actions"
  | "meeting"
  | "limitations"

interface Sheet {
  id: SheetId
  number: string
  label: string
  description: string
  icon: ReactNode
}

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  finding: "Finding",
  description: "Description",
  evidence: "Supporting Evidence",
  business_impact: "Business Impact",
  priority: "Priority",
  action: "Recommended Action",
  reason: "Why This Matters",
  expected_benefit: "Expected Benefit",
  point: "Discussion Point",
  supporting_evidence: "Supporting Evidence",
  recommended_action: "Recommended Action",
}

function formatLabel(key: string): string {
  return (
    FIELD_LABELS[key.toLowerCase()] ??
    key
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  )
}

function getObject(item: unknown): InsightObject | null {
  if (typeof item !== "object" || item === null || Array.isArray(item)) {
    return null
  }

  return item as InsightObject
}

function hasContent(value: unknown): boolean {
  if (value === null || value === undefined) return false

  if (typeof value === "string") return value.trim().length > 0

  if (Array.isArray(value)) return value.some(hasContent)

  if (typeof value === "object") {
    return Object.values(value as InsightObject).some(hasContent)
  }

  return true
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "Not provided"

  if (typeof value === "string") return value

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value)
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).join(", ")
  }

  if (typeof value === "object") {
    return Object.entries(value as InsightObject)
      .map(([key, item]) => `${formatLabel(key)}: ${formatValue(item)}`)
      .join(" · ")
  }

  return String(value)
}

function getField(object: InsightObject, field: string): unknown {
  const entry = Object.entries(object).find(
    ([key]) => key.toLowerCase() === field.toLowerCase()
  )

  return entry?.[1]
}

function getPriority(item: unknown): string | null {
  const object = getObject(item)
  const value = object ? getField(object, "priority") : null

  return typeof value === "string" ? value.toLowerCase() : null
}

function getTitle(item: unknown): string {
  const object = getObject(item)
  if (!object) return ""

  const value = getField(object, "title")
  return typeof value === "string" ? value : ""
}

function PriorityBadge({ priority }: { priority: string | null }) {
  if (!priority) return null

  const styles: Record<string, string> = {
    high: "border-red-200 bg-red-50 text-red-700",
    medium: "border-amber-200 bg-amber-50 text-amber-700",
    low: "border-blue-200 bg-blue-50 text-blue-700",
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold capitalize ${
        styles[priority] ?? "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {priority} priority
    </span>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
  icon,
  count,
}: {
  eyebrow: string
  title: string
  description: string
  icon: ReactNode
  count?: number
}) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="rounded-2xl bg-blue-50 p-3.5 text-blue-600">
          {icon}
        </div>

        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.17em] text-blue-600">
            {eyebrow}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>

      {count !== undefined && (
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  )
}

function DetailBlock({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: unknown
  highlight?: boolean
}) {
  if (!hasContent(value)) return null

  return (
    <div
      className={`rounded-xl p-4 ${
        highlight ? "border border-blue-100 bg-blue-50/70" : "bg-slate-50"
      }`}
    >
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        {label}
      </p>
      <p className="whitespace-pre-line text-sm leading-7 text-slate-700">
        {formatValue(value)}
      </p>
    </div>
  )
}

function GenericInsightCard({
  item,
  index,
  variant = "default",
}: {
  item: unknown
  index: number
  variant?: "default" | "finding" | "recommendation" | "talking"
}) {
  const object = getObject(item)

  if (!object) {
    return (
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:break-inside-avoid">
        <p className="text-sm leading-7 text-slate-700">
          {formatValue(item)}
        </p>
      </article>
    )
  }

  const entries = Object.entries(object).filter(([, value]) => hasContent(value))
  const title = getTitle(item)
  const priority = getPriority(item)

  const primaryField =
    variant === "recommendation"
      ? "action"
      : variant === "talking"
        ? "point"
        : variant === "finding"
          ? "finding"
          : "description"

  const evidenceFields = ["evidence", "supporting_evidence"]
  const primaryEntry = entries.find(
    ([key]) => key.toLowerCase() === primaryField
  )
  const evidenceEntry = entries.find(([key]) =>
    evidenceFields.includes(key.toLowerCase())
  )

  const excluded = [
    "title",
    "priority",
    primaryField,
    ...(evidenceEntry ? [evidenceEntry[0].toLowerCase()] : []),
  ]

  const otherEntries = entries.filter(
    ([key]) => !excluded.includes(key.toLowerCase())
  )

  const isRecommendation = variant === "recommendation"
  const isFinding = variant === "finding"

  return (
    <article
      className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md print:break-inside-avoid print:shadow-none ${
        isRecommendation
          ? "border-purple-200"
          : isFinding
            ? "border-blue-200"
            : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
              isRecommendation
                ? "bg-purple-50 text-purple-700"
                : isFinding
                  ? "bg-blue-50 text-blue-700"
                  : "bg-slate-100 text-slate-600"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <h3 className="pt-1 text-base font-bold leading-6 text-slate-900">
            {title || `${formatLabel(primaryField)} ${index + 1}`}
          </h3>
        </div>

        <PriorityBadge priority={priority} />
      </div>

      <div className="space-y-4 p-5">
        {primaryEntry && (
          <DetailBlock
            label={formatLabel(primaryEntry[0])}
            value={primaryEntry[1]}
            highlight
          />
        )}

        {evidenceEntry && (
          <div>
            <div className="mb-2 flex items-center gap-2 text-blue-600">
              <BarChart3 size={14} />
              <p className="text-[10px] font-bold uppercase tracking-wider">
                {formatLabel(evidenceEntry[0])}
              </p>
            </div>
            <p className="text-sm leading-7 text-slate-600 print:text-xs print:leading-5">
              {formatValue(evidenceEntry[1])}
            </p>
          </div>
        )}

        {otherEntries.map(([key, value]) => (
          <DetailBlock key={key} label={formatLabel(key)} value={value} />
        ))}
      </div>
    </article>
  )
}

function AssessmentCard({
  item,
  type,
}: {
  item: unknown
  type: "strength" | "risk"
}) {
  const object = getObject(item)

  if (!object) {
    return (
      <article className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm leading-7 text-slate-700">
          {formatValue(item)}
        </p>
      </article>
    )
  }

  const title = getTitle(item)
  const priority = getPriority(item)
  const description = getField(object, "description")
  const evidence = getField(object, "evidence")
  const action = getField(object, "recommended_action")
  const isRisk = type === "risk"

  return (
    <article
      className={`rounded-2xl border bg-white p-5 shadow-sm print:break-inside-avoid print:p-3 ${
        isRisk ? "border-amber-200" : "border-emerald-200"
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3 print:mb-2 print:gap-2">
        <div className="flex items-start gap-3">
          <div
            className={`rounded-lg p-2 ${
              isRisk
                ? "bg-amber-50 text-amber-600"
                : "bg-emerald-50 text-emerald-600"
            }`}
          >
            {isRisk ? <ShieldAlert size={18} /> : <Check size={18} />}
          </div>
          <h3 className="text-base font-bold leading-6 text-slate-900">
            {title || (isRisk ? "Risk" : "Positive highlight")}
          </h3>
        </div>
        <PriorityBadge priority={priority} />
      </div>

      <p className="text-sm leading-7 text-slate-600 print:text-xs print:leading-5">
        {formatValue(description)}
      </p>

      {hasContent(evidence) && (
        <div className="mt-4 border-t border-slate-100 pt-4 print:mt-2 print:pt-2">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Supporting evidence
          </p>
          <p className="text-sm leading-6 text-slate-600 print:text-xs print:leading-5">
            {formatValue(evidence)}
          </p>
        </div>
      )}

      {hasContent(action) && (
        <DetailBlock label="Recommended action" value={action} />
      )}
    </article>
  )
}

function TalkingPoint({
  item,
  index,
}: {
  item: unknown
  index: number
}) {
  const object = getObject(item)

  if (!object) {
    return (
      <div className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <span className="font-bold text-blue-600">
          {String(index + 1).padStart(2, "0")}
        </span>
        <p className="text-sm leading-7 text-slate-700">
          {formatValue(item)}
        </p>
      </div>
    )
  }

  const point = getField(object, "point")
  const evidence = getField(object, "supporting_evidence")

  return (
    <article className="grid gap-3 rounded-xl border border-blue-100 bg-white p-5 shadow-sm sm:grid-cols-[48px_1fr] print:break-inside-avoid">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
        {String(index + 1).padStart(2, "0")}
      </div>

      <div>
        <p className="text-base font-semibold leading-7 text-slate-900">
          {formatValue(point)}
        </p>

        {hasContent(evidence) && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-600">
              Supporting evidence
            </p>
            <p className="text-sm leading-6 text-slate-500">
              {formatValue(evidence)}
            </p>
          </div>
        )}
      </div>
    </article>
  )
}

function EmptySection({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6">
      <p className="font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
    </div>
  )
}

export default function MeetingInsightsPage({
  datasetId,
  datasetName,
}: MeetingInsightsPageProps) {
  const [insights, setInsights] = useState<Insights | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [activeSheet, setActiveSheet] = useState<SheetId>("overview")
  const [isPrinting, setIsPrinting] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function fetchInsights() {
      try {
        setLoading(true)
        setError(null)
        setInsights(null)

        const result = await getDashboardData(datasetId)

        if (!cancelled) {
          setInsights(result.business_insights?.insights ?? null)
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Meeting insights loading failed:", err)
          setError(
            "Unable to load meeting insights. Please check your backend connection."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchInsights()

    return () => {
      cancelled = true
    }
  }, [datasetId, retryCount])

  const hasInsights = useMemo(
    () => (insights ? hasContent(insights) : false),
    [insights]
  )

  const findings = (insights?.key_findings ?? []).filter(hasContent)
  const strengths = (insights?.strengths ?? []).filter(hasContent)
  const risks = (insights?.risks_and_concerns ?? []).filter(hasContent)
  const recommendations = (insights?.recommendations ?? []).filter(hasContent)
  const talkingPoints = (insights?.meeting_talking_points ?? []).filter(hasContent)
  const limitations = (insights?.data_limitations ?? []).filter(hasContent)

  const sheets: Sheet[] = [
    {
      id: "overview",
      number: "01",
      label: "Overview",
      description: "Executive summary and report overview",
      icon: <LayoutDashboard size={17} />,
    },
    {
      id: "findings",
      number: "02",
      label: "Key Findings",
      description: "Important discoveries and supporting evidence",
      icon: <Search size={17} />,
    },
    {
      id: "assessment",
      number: "03",
      label: "Assessment",
      description: "Positive highlights and business risks",
      icon: <BarChart3 size={17} />,
    },
    {
      id: "actions",
      number: "04",
      label: "Actions",
      description: "Recommended actions and expected benefits",
      icon: <Lightbulb size={17} />,
    },
    {
      id: "meeting",
      number: "05",
      label: "Meeting Prep",
      description: "Discussion points for your next meeting",
      icon: <MessageSquareText size={17} />,
    },
    {
      id: "limitations",
      number: "06",
      label: "Limitations",
      description: "Important data limitations and considerations",
      icon: <Info size={17} />,
    },
  ]

  const handleExport = () => {
    setIsPrinting(true)

    window.setTimeout(() => {
      window.print()
      setIsPrinting(false)
    }, 300)
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-7">
        <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
        <div>
          <p className="font-semibold text-slate-800">
            Preparing your meeting report
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Loading insights from your dataset...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h2 className="font-semibold text-red-800">
              Unable to load meeting insights
            </h2>
            <p className="mt-1 text-sm text-red-700">{error}</p>
            <button
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              <RefreshCw size={15} />
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!insights || !hasInsights) {
    return (
      <EmptySection
        title="No meeting insights available"
        description="The dashboard data was loaded, but no generated insights were returned for this dataset."
      />
    )
  }

  const showSheet = (id: SheetId) => isPrinting || activeSheet === id

  return (
    <div className="w-full space-y-6 pb-10 text-slate-900">

      {/* Report header */}
      <header className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-7 text-white shadow-lg sm:px-9 sm:py-9 print:rounded-none print:bg-white print:text-slate-900 print:shadow-none">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl print:hidden" />
        <div className="pointer-events-none absolute -bottom-36 right-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl print:hidden" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-200 print:border-slate-200 print:bg-slate-50 print:text-blue-700">
              <Sparkles size={14} />
              INSIGHTIQ INTELLIGENCE REPORT
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Meeting Insights
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 print:text-slate-600">
              Explore your dataset through key discoveries, business
              assessments, recommended actions and meeting-ready insights.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300 print:text-slate-600">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 print:bg-slate-100">
                <FileText size={14} />
                Business analysis
              </span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 print:bg-slate-100">
                <CalendarDays size={14} />
                Meeting preparation
              </span>
            </div>
          </div>

          <button
            onClick={handleExport}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50 print:hidden"
          >
            <Download size={17} />
            Export Full Report
          </button>
        </div>

        <div className="relative mt-7 border-t border-white/15 pt-5 print:border-slate-200">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Analyzed dataset
          </p>
          <p className="mt-1 break-all text-sm font-medium text-slate-200 print:text-slate-700">
            {datasetName}
          </p>
        </div>
      </header>

      {/* Report navigation */}
      {!isPrinting && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print:hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
              Report sections
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Select a section to explore its insights.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6">
            {sheets.map((sheet) => {
              const selected = activeSheet === sheet.id

              return (
                <button
                  key={sheet.id}
                  onClick={() => setActiveSheet(sheet.id)}
                  className={`relative flex min-h-[92px] flex-col items-start justify-center gap-2 border-b border-r border-slate-100 px-4 py-4 text-left transition hover:bg-blue-50/60 ${
                    selected
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600"
                  }`}
                >
                  {selected && (
                    <span className="absolute inset-x-0 top-0 h-[3px] bg-blue-600" />
                  )}

                  <div className="flex w-full items-center justify-between">
                    <span
                      className={
                        selected ? "text-blue-600" : "text-slate-400"
                      }
                    >
                      {sheet.icon}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {sheet.number}
                    </span>
                  </div>

                  <span
                    className={`text-sm font-bold ${
                      selected ? "text-blue-700" : "text-slate-700"
                    }`}
                  >
                    {sheet.label}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Active sheet information */}
      {!isPrinting && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {sheets.find((sheet) => sheet.id === activeSheet)?.number} / 06
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {sheets.find((sheet) => sheet.id === activeSheet)?.label}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {sheets.find((sheet) => sheet.id === activeSheet)?.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={activeSheet === "overview"}
              onClick={() => {
                const index = sheets.findIndex(
                  (sheet) => sheet.id === activeSheet
                )
                setActiveSheet(sheets[index - 1].id)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              disabled={activeSheet === "limitations"}
              onClick={() => {
                const index = sheets.findIndex(
                  (sheet) => sheet.id === activeSheet
                )
                setActiveSheet(sheets[index + 1].id)
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Sheet 1: Overview */}
      {showSheet("overview") && (
        <section className="space-y-7 print:break-before-page">
          <SectionHeading
            eyebrow="01 / Report overview"
            title="Executive Summary"
            description="The overall picture emerging from your dataset."
            icon={<LayoutDashboard size={22} />}
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Key Findings",
                value: findings.length,
                icon: <Search size={19} />,
                color: "text-blue-600 bg-blue-50",
              },
              {
                label: "Positive Highlights",
                value: strengths.length,
                icon: <TrendingUp size={19} />,
                color: "text-emerald-600 bg-emerald-50",
              },
              {
                label: "Risks Identified",
                value: risks.length,
                icon: <ShieldAlert size={19} />,
                color: "text-amber-600 bg-amber-50",
              },
              {
                label: "Recommended Actions",
                value: recommendations.length,
                icon: <Lightbulb size={19} />,
                color: "text-purple-600 bg-purple-50",
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    {metric.label}
                  </span>
                  <span className={`rounded-xl p-2.5 ${metric.color}`}>
                    {metric.icon}
                  </span>
                </div>
                <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          {hasContent(insights.executive_summary) ? (
            <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-7 sm:p-9 print:break-inside-avoid print:bg-white">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                  <FileText size={22} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                    At a glance
                  </p>
                  <h3 className="text-xl font-bold text-slate-900">
                    Executive Summary
                  </h3>
                </div>
              </div>

              <p className="w-full max-w-none whitespace-pre-line text-sm leading-8 text-slate-700 sm:text-base">
                {formatValue(insights.executive_summary)}
              </p>
            </div>
          ) : (
            <EmptySection
              title="Executive summary unavailable"
              description="No executive summary was returned for this dataset."
            />
          )}

        </section>
      )}

      {/* Sheet 2: Key Findings */}
      {showSheet("findings") && (
        <section className="space-y-6 print:break-before-page">
          <SectionHeading
            eyebrow="02 / Discover"
            title="Key Findings"
            description="The most significant patterns and discoveries identified in your data."
            icon={<Sparkles size={22} />}
            count={findings.length}
          />

          {findings.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {findings.map((item, index) => (
                <GenericInsightCard
                  key={index}
                  item={item}
                  index={index}
                  variant="finding"
                />
              ))}
            </div>
          ) : (
            <EmptySection
              title="No key findings available"
              description="No findings were returned for this dataset."
            />
          )}
        </section>
      )}

      {/* Sheet 3: Business Assessment */}
      {showSheet("assessment") && (
        <section className="space-y-6 print:break-before-page">
          <SectionHeading
            eyebrow="03 / Evaluate"
            title="Business Assessment"
            description="A balanced view of positive patterns and areas that require attention."
            icon={<BarChart3 size={22} />}
            count={strengths.length + risks.length}
          />

          <div className="grid gap-6 xl:grid-cols-2 print:grid-cols-2 print:gap-3">
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40">
              <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50 px-5 py-4">
                <div className="flex items-center gap-3">
                  <TrendingUp size={20} className="text-emerald-600" />
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Positive Highlights
                    </h3>
                    <p className="text-xs text-slate-500">
                      Strengths and positive patterns
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700">
                  {strengths.length}
                </span>
              </div>

              <div className="space-y-3 p-4 print:space-y-2 print:p-2">
                {strengths.length > 0 ? (
                  strengths.map((item, index) => (
                    <AssessmentCard
                      key={index}
                      item={item}
                      type="strength"
                    />
                  ))
                ) : (
                  <EmptySection
                    title="No positive highlights"
                    description="No strengths were returned."
                  />
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/40">
              <div className="flex items-center justify-between border-b border-amber-100 bg-amber-50 px-5 py-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert size={20} className="text-amber-600" />
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Risks and Concerns
                    </h3>
                    <p className="text-xs text-slate-500">
                      Areas that need attention
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-700">
                  {risks.length}
                </span>
              </div>

              <div className="space-y-3 p-4">
                {risks.length > 0 ? (
                  risks.map((item, index) => (
                    <AssessmentCard
                      key={index}
                      item={item}
                      type="risk"
                    />
                  ))
                ) : (
                  <EmptySection
                    title="No risks identified"
                    description="No risks or concerns were returned."
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sheet 4: Recommended Actions */}
      {showSheet("actions") && (
        <section className="space-y-6 print:break-before-page">
          <SectionHeading
            eyebrow="04 / Take action"
            title="Recommended Actions"
            description="Practical next steps based on the analytical findings."
            icon={<Lightbulb size={22} />}
            count={recommendations.length}
          />

          {recommendations.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {recommendations.map((item, index) => (
                <GenericInsightCard
                  key={index}
                  item={item}
                  index={index}
                  variant="recommendation"
                />
              ))}
            </div>
          ) : (
            <EmptySection
              title="No recommendations available"
              description="No recommended actions were returned."
            />
          )}
        </section>
      )}

      {/* Sheet 5: Meeting Preparation */}
      {showSheet("meeting") && (
        <section className="space-y-6 print:break-before-page">
          <div className="rounded-3xl border border-blue-200 bg-blue-50/50 p-6 sm:p-8">
            <SectionHeading
              eyebrow="05 / Discuss"
              title="Meeting Preparation"
              description="Use these talking points to guide your next business discussion."
              icon={<MessageSquareText size={22} />}
              count={talkingPoints.length}
            />

            {talkingPoints.length > 0 ? (
              <div className="space-y-4">
                {talkingPoints.map((item, index) => (
                  <TalkingPoint key={index} item={item} index={index} />
                ))}
              </div>
            ) : (
              <EmptySection
                title="No talking points available"
                description="No meeting discussion points were returned."
              />
            )}
          </div>
        </section>
      )}

      {/* Sheet 6: Data Limitations */}
      {showSheet("limitations") && (
        <section className="space-y-6 print:break-before-page">
          <SectionHeading
            eyebrow="06 / Interpret carefully"
            title="Data Limitations"
            description="Important considerations when interpreting the findings and recommendations."
            icon={<Info size={22} />}
            count={limitations.length}
          />

          {limitations.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {limitations.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 rounded-xl border border-orange-100 bg-white p-5 shadow-sm print:break-inside-avoid"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-orange-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-7 text-slate-600">
                    {formatValue(item)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptySection
              title="No data limitations returned"
              description="No limitations were included in the generated report."
            />
          )}

          <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-5">
            <div className="flex items-start gap-3">
              <Info size={19} className="mt-0.5 shrink-0 text-orange-600" />
              <div>
                <p className="font-semibold text-slate-800">
                  Interpretation note
                </p>
                <p className="mt-1 text-sm leading-7 text-slate-600">
                  Findings and recommendations should be interpreted in the
                  context of the available data. Consider the limitations
                  above before making business decisions.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Report footer */}
      <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center print:break-inside-avoid">
        <div className="flex items-start gap-2 text-sm text-slate-500">
          <CheckCircle2
            size={17}
            className="mt-0.5 shrink-0 text-emerald-600"
          />
          <p className="max-w-2xl leading-6">
            This report is based on the analytical results returned for the
            uploaded dataset. Recommendations should be reviewed in the
            appropriate business context.
          </p>
        </div>

        <span className="text-[10px] font-bold tracking-[0.18em] text-slate-400">
          POWERED BY INSIGHTIQ
        </span>
      </footer>

      {/* Print-only report heading */}
      {isPrinting && (
        <div className="hidden print:block">
          <h1 className="text-2xl font-bold">InsightIQ — Full Meeting Insights Report</h1>
          <p className="mt-2 text-sm text-slate-500">{datasetName}</p>
        </div>
      )}
    </div>
  )
}
