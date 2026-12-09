
export interface KPI {
  name: string
  value: number
  unit?: string
  format?: string
  category?: string
  description?: string
  formula?: string
  assumption?: string | null
}

export interface ChartAxis {
  column?: string
  label?: string
  field?: string
  aggregation?: string
}

export interface ChartDefinition {
  chart_id: string
  title: string
  description?: string
  chart_type: string
  visualization?: string
  category?: string
  x_axis?: ChartAxis
  y_axis?: ChartAxis
  data: Record<string, unknown>[]
  reason?: string
  priority?: string
}

export interface DashboardFilter {
  column: string
  filter_type: string
  label: string
  options?: string[]
  min?: number | string
  max?: number | string
  missing_count?: number
}

export interface DatasetOverview {
  total_rows: number
  total_columns: number
  missing_cells: number
  duplicate_rows: number
  [key: string]: unknown
}

export interface DatasetProfile {
  overview: DatasetOverview
  [key: string]: unknown
}

export interface BusinessInsights {
  executive_summary?: string
  key_findings?: unknown[]
  strengths?: unknown[]
  risks_and_concerns?: unknown[]
  recommendations?: unknown[]
  meeting_talking_points?: unknown[]
  data_limitations?: unknown[]
}

export interface DashboardResponse {
  success: boolean
  dataset_id: string

  dataset_profile: DatasetProfile

  dataset_understanding: Record<string, unknown>

  analytics: Record<string, unknown>

  kpis: {
    success: boolean
    kpi_count: number
    kpis: KPI[]
    unavailable_kpis: unknown[]
  }

  business_insights: {
    success: boolean
    insights: BusinessInsights
  }

  visualizations: {
    success: boolean
    kpi_cards: KPI[]
    charts: ChartDefinition[]
    filters: DashboardFilter[]
    [key: string]: unknown
  }

  message: string
}
