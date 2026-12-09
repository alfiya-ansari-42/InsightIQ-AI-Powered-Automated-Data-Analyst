
import { useEffect, useState } from "react"
import {
  RefreshCw,
  AlertCircle,
} from "lucide-react"

import KPICards from "../components/dashboard/KPICards"
import DynamicCharts from "../components/dashboard/DynamicCharts"
import { getDashboardData } from "../services/dashboardService"
import type { DashboardResponse, KPI } from "../types/dashboard"

interface DashboardPageProps {
  datasetId: string
}

interface ChartDefinition {
  chart_id: string
  title: string
  description?: string
  chart_type: string
  visualization?: string
  category?: string
  x_axis?: {
    column?: string
    label?: string
    field?: string
    aggregation?: string
  }
  y_axis?: {
    column?: string
    label?: string
    aggregation?: string
  }
  data: Record<string, unknown>[]
  reason?: string
  priority?: string
}

interface DashboardFilter {
  column: string
  filter_type: string
  label: string
  options?: string[]
  min?: number | string
  max?: number | string
  missing_count?: number
}

type DataRecord = Record<string, unknown>

function isRecord(value: unknown): value is DataRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function findMetadataText(value: unknown, depth = 0): string[] {
  if (!isRecord(value) || depth > 3) {
    return []
  }

  const results: string[] = []

  const metadataKeys =
    /dataset_name|dataset_title|dataset_description|business_context|industry|domain|subject_area|topic|dataset_summary/i

  for (const [key, item] of Object.entries(value)) {
    if (
      metadataKeys.test(key) &&
      typeof item === "string" &&
      item.trim()
    ) {
      results.push(item.trim())
    } else if (isRecord(item)) {
      results.push(...findMetadataText(item, depth + 1))
    }
  }

  return results
}

function formatColumnName(value: string): string {
  return value
    .replace(/\.(csv|xlsx?|json)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function getDatasetTitle(data: DashboardResponse): string {
  const rawData = data as unknown as DataRecord

  const metadataText = [
    ...findMetadataText(rawData.dataset_understanding),
    ...findMetadataText(rawData.dataset_profile),
  ]

  const visualizations = isRecord(rawData.visualizations)
    ? rawData.visualizations
    : {}

  const charts = Array.isArray(visualizations.charts)
    ? visualizations.charts as ChartDefinition[]
    : []

  const filters = Array.isArray(visualizations.filters)
    ? visualizations.filters as DashboardFilter[]
    : []

  const kpis = Array.isArray(visualizations.kpi_cards)
    ? visualizations.kpi_cards as KPI[]
    : []

  const columnNames = [
    ...filters.map((filter) => filter.column || filter.label),
    ...charts.flatMap((chart) => [
      chart.x_axis?.column,
      chart.y_axis?.column,
    ]),
    ...kpis.map((kpi) => kpi.name),
  ].filter((value): value is string => Boolean(value))

  const context = [
    ...metadataText,
    ...columnNames,
  ].join(" ").toLowerCase()

  const domains = [
    {
      keywords: [
        "healthcare", "patient", "medical", "hospital",
        "diagnosis", "treatment", "clinical", "ehr",
      ],
      title: "Healthcare Data Overview",
    },
    {
      keywords: [
        "employee", "workforce", "salary", "department",
        "staff", "attendance", "performance review",
      ],
      title: "Workforce Analytics Overview",
    },
    {
      keywords: [
        "customer", "churn", "retention", "customer_id",
        "satisfaction", "loyalty",
      ],
      title: "Customer Analytics Overview",
    },
    {
      keywords: [
        "inventory", "stock", "warehouse", "supplier",
        "reorder", "product_stock",
      ],
      title: "Inventory Analytics Overview",
    },
    {
      keywords: [
        "student", "education", "school", "university",
        "grade", "exam", "course", "enrollment",
      ],
      title: "Education Analytics Overview",
    },
    {
      keywords: [
        "revenue", "sales", "order_date", "order_id",
        "transaction", "selling_price",
      ],
      title: "Sales Performance Overview",
    },
    {
      keywords: [
        "profit", "expense", "budget", "financial",
        "income", "cost", "investment",
      ],
      title: "Financial Analytics Overview",
    },
  ]

  for (const domain of domains) {
    if (domain.keywords.some((keyword) => context.includes(keyword))) {
      return domain.title
    }
  }

  const datasetName = metadataText.find((item) => item.length < 80)

  if (datasetName) {
    return `${formatColumnName(datasetName.trim())} Overview`
  }

  const uniqueColumns = [...new Set(columnNames)]
    .filter((name) => name.length < 40)
    .slice(0, 2)

  if (uniqueColumns.length >= 2) {
    return `${formatColumnName(uniqueColumns[0])} & ${formatColumnName(uniqueColumns[1])} Overview`
  }

  if (uniqueColumns.length === 1) {
    return `${formatColumnName(uniqueColumns[0])} Analytics Overview`
  }

  return "Dataset Insights Overview"
}

export default function DashboardPage({
  datasetId,
}: DashboardPageProps) {
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchDashboard() {
      try {
        setLoading(true)
        setError(null)
        setData(null)

        const result = await getDashboardData(datasetId)

        if (!cancelled) {
          setData(result)
        }
      } catch (err) {
        console.error("Dashboard loading failed:", err)

        if (!cancelled) {
          setData(null)
          setError(
            "Unable to load dashboard data. Please check your backend connection and try again."
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchDashboard()

    return () => {
      cancelled = true
    }
  }, [datasetId])

  const visualizations = data?.visualizations

  const charts: ChartDefinition[] = Array.isArray(visualizations?.charts)
    ? visualizations.charts as ChartDefinition[]
    : []

  const filters: DashboardFilter[] = Array.isArray(visualizations?.filters)
    ? visualizations.filters as DashboardFilter[]
    : []

  const kpisWithoutDescriptions: KPI[] = (
    Array.isArray(visualizations?.kpi_cards)
      ? visualizations.kpi_cards
      : []
  ).map((kpi) => ({
    ...kpi,
    description: "",
  }))

  const dashboardTitle = data
    ? getDatasetTitle(data)
    : "Dataset Insights Overview"

  return (
    <div className="dashboard-page min-h-screen bg-slate-50 text-slate-900">

      {/* Dynamic Dataset Heading */}
      {data && !loading && (
        <div className="flex flex-col items-center justify-center py-4 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {dashboardTitle}
          </h1>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="dashboard-state">
          <RefreshCw
            className="animate-spin text-blue-600"
            size={22}
          />

          <div>
            <strong>Analyzing your dataset</strong>
            <p>Preparing KPIs and visualizations...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="dashboard-error">
          <AlertCircle size={21} />

          <div>
            <strong>Dashboard loading failed</strong>
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Dashboard Content */}
      {data && !loading && !error && (
        <div className="dashboard-content">

          {/* KPI Section */}
          <section className="dashboard-kpi-section">
            <div className="section-heading mb-4 flex flex-col items-center justify-center text-center">
              <h2 className="text-lg font-bold text-slate-900">
                Key Performance Indicators
              </h2>
            </div>

            <KPICards
              kpis={kpisWithoutDescriptions}
            />
          </section>

          {/* Data Exploration */}
          <section className="dashboard-exploration">
            <div className="section-heading exploration-heading mb-6 flex flex-col items-center justify-center text-center">
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Data Exploration
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Interactive visualizations selected for your dataset
              </p>
            </div>

            <DynamicCharts
              charts={charts}
              filters={filters}
            />
          </section>
        </div>
      )}
    </div>
  )
}
