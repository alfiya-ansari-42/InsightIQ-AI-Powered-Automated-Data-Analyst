
import { useMemo, useState } from "react"

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Treemap,
  Label,
} from "recharts"

import {
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  ScatterChart as ScatterChartIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCcw,
  CalendarDays,
  SlidersHorizontal,
  Search,
  X,
  Check,
  Filter,
} from "lucide-react"

// ---------------------------------------------------------
// TYPES
// ---------------------------------------------------------

interface ChartAxis {
  column?: string
  label?: string
  field?: string
  aggregation?: string
}

interface ChartDefinition {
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

interface DashboardFilter {
  column: string
  filter_type: string
  label: string
  options?: string[]
  min?: number | string
  max?: number | string
  missing_count?: number
}

interface DynamicChartsProps {
  charts: ChartDefinition[]
  filters: DashboardFilter[]
}

interface RangeValue {
  min: string
  max: string
}

// ---------------------------------------------------------
// CONSTANTS
// ---------------------------------------------------------

const CHART_COLORS = [
  "#3978E8",
  "#8B5CF6",
  "#0D9488",
  "#E59A25",
  "#E05B78",
  "#0891B2",
  "#7950C5",
  "#65A30D",
]

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

function getXAxisKey(chart: ChartDefinition) {
  if (chart.chart_type === "scatter" || chart.chart_type === "bubble") return "x"
  if (chart.visualization === "histogram") return "range"
  return chart.x_axis?.field || "category"
}

function getYAxisKey(chart: ChartDefinition) {
  if (chart.chart_type === "scatter" || chart.chart_type === "bubble") return "y"
  if (chart.visualization === "histogram") return "count"
  return "value"
}

function humanizeAxisName(value?: string) {
  if (!value) return ""

  const normalized = value.replace(/[_-]+/g, " ").trim()
  const special: Record<string, string> = {
    revenue_eur: "Revenue (€)",
    revenue_euro: "Revenue (€)",
    revenue_usd: "Revenue ($)",
    revenue_gbp: "Revenue (£)",
    quantity: "Quantity (units)",
    units_sold: "Units sold",
    order_date: "Order date",
    date: "Date",
    period: "Month",
    time: "Month",
  }
  const key = value.toLowerCase().replace(/[\s-]+/g, "_")
  if (special[key]) return special[key]

  return normalized.replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function getXAxisLabel(chart: ChartDefinition) {
  const raw = chart.x_axis?.label || chart.x_axis?.column || chart.x_axis?.field
  if (raw) {
    const normalized = raw.toLowerCase()
    if (["period", "time", "month", "date", "order_date"].includes(normalized)) {
      return normalized === "order_date" || normalized === "date" ? "Date" : "Month"
    }
    return humanizeAxisName(raw)
  }
  return chart.visualization === "histogram" ? "Value range" : "Category"
}

function getYAxisLabel(chart: ChartDefinition) {
  if (chart.y_axis?.label) return chart.y_axis.label

  const column = humanizeAxisName(chart.y_axis?.column)
  const aggregation = chart.y_axis?.aggregation?.toLowerCase()

  if (column && aggregation === "sum") return `Total ${column}`
  if (column && aggregation === "mean") return `Average ${column}`
  if (column && aggregation === "count") return `Count of ${column}`
  if (column && aggregation === "max") return `Maximum ${column}`
  if (column && aggregation === "min") return `Minimum ${column}`

  return column || (chart.visualization === "histogram" ? "Frequency" : "Value")
}

function formatTooltipValue(value: unknown, chart: ChartDefinition) {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return getDisplayLabel(value)

  const column = `${chart.y_axis?.column || ""} ${chart.y_axis?.label || ""}`.toLowerCase()
  const isCurrency = /revenue|price|amount|cost|profit|eur|usd|gbp/.test(column)
  const currency = column.includes("usd") ? "USD" : column.includes("gbp") ? "GBP" : "EUR"

  if (isCurrency) {
    return new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numeric)
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(numeric)
}

function getDisplayLabel(value: unknown) {
  if (value === null || value === undefined) return "Unknown"
  return String(value)
}

function getChartIcon(type: string) {
  switch (type) {
    case "line":
    case "area":
      return LineChartIcon
    case "pie":
    case "donut":
      return PieChartIcon
    case "scatter":
    case "bubble":
      return ScatterChartIcon
    default:
      return BarChart3
  }
}

// ---------------------------------------------------------
// CHART RENDERER
// ---------------------------------------------------------

function DynamicChart({
  chart,
  data,
  color,
}: {
  chart: ChartDefinition
  data: Record<string, unknown>[]
  color: string
}) {
  const xKey = getXAxisKey(chart)
  const yKey = getYAxisKey(chart)
  const type = chart.chart_type

  const grid = (
    <CartesianGrid
      strokeDasharray="3 5"
      stroke="#E8EDF4"
      vertical={false}
    />
  )

  const xAxis = (
    <XAxis
      dataKey={xKey}
      stroke="#94A3B8"
      tick={{ fill: "#64748B", fontSize: 11 }}
      tickLine={false}
      axisLine={{ stroke: "#E2E8F0" }}
      dy={8}
    >
      <Label
        value={getXAxisLabel(chart)}
        position="insideBottom"
        offset={-22}
        fill="#64748B"
        fontSize={11}
      />
    </XAxis>
  )

  const yAxis = (
    <YAxis
      stroke="#94A3B8"
      tick={{ fill: "#64748B", fontSize: 11 }}
      tickLine={false}
      axisLine={false}
      width={55}
    >
      <Label
        value={getYAxisLabel(chart)}
        angle={-90}
        position="insideLeft"
        offset={8}
        fill="#64748B"
        fontSize={11}
        style={{ textAnchor: "middle" }}
      />
    </YAxis>
  )

  const tooltip = (
    <Tooltip
      cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
      formatter={(value) => [formatTooltipValue(value, chart), getYAxisLabel(chart)]}
      labelFormatter={(label) => `${getXAxisLabel(chart)}: ${getDisplayLabel(label)}`}
      contentStyle={{
        backgroundColor: "#FFFFFF",
        border: "1px solid #E2E8F0",
        borderRadius: "12px",
        color: "#1E293B",
        fontSize: 12,
        padding: "10px 14px",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.10)",
      }}
    />
  )

  if (data.length === 0) {
    return (
      <div className="chart-empty">
        No data available for the selected filters.
      </div>
    )
  }

  // Correlation heatmap
  if (type === "heatmap") {
    const variables = Array.from(
      new Set(
        data.flatMap((item) => [
          String(item.column_1),
          String(item.column_2),
        ])
      )
    )

    const lookup = new Map<string, number>()

    data.forEach((item) => {
      lookup.set(
        `${item.column_1}|${item.column_2}`,
        Number(item.correlation)
      )
    })

    return (
      <div className="heatmap-container">
        <table className="heatmap-table">
          <thead>
            <tr>
              <th>Variable</th>
              {variables.map((variable) => (
                <th key={variable}>{variable}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {variables.map((row) => (
              <tr key={row}>
                <th>{row}</th>

                {variables.map((column) => {
                  const value = lookup.get(`${row}|${column}`)

                  if (value === undefined) {
                    return <td key={column}>—</td>
                  }

                  const intensity = Math.min(Math.abs(value), 1)

                  return (
                    <td
                      key={column}
                      style={{
                        backgroundColor:
                          value >= 0
                            ? `rgba(16, 185, 129, ${0.12 + intensity * 0.65})`
                            : `rgba(239, 68, 68, ${0.12 + intensity * 0.65})`,
                        color: intensity > 0.55 ? "#FFFFFF" : "#334155",
                      }}
                    >
                      {value.toFixed(2)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  // Scatter and bubble charts
  if (type === "scatter" || type === "bubble") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 12, right: 18, bottom: 38, left: 18 }}>
          <CartesianGrid stroke="#E8EDF4" strokeDasharray="3 5" />
          <XAxis
            type="number"
            dataKey="x"
            name={getXAxisLabel(chart)}
            tick={{ fontSize: 11, fill: "#64748B" }}
          >
            <Label value={getXAxisLabel(chart)} position="insideBottom" offset={-22} fill="#64748B" fontSize={11} />
          </XAxis>
          <YAxis
            type="number"
            dataKey="y"
            name={getYAxisLabel(chart)}
            tick={{ fontSize: 11, fill: "#64748B" }}
            width={60}
          >
            <Label value={getYAxisLabel(chart)} angle={-90} position="insideLeft" offset={8} fill="#64748B" fontSize={11} style={{ textAnchor: "middle" }} />
          </YAxis>
          {type === "bubble" && (
            <ZAxis dataKey="z" range={[60, 420]} />
          )}
          {tooltip}
          <Scatter data={data}>
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    )
  }

  // Pie and donut charts
  if (type === "pie" || type === "donut") {
    // Calculate percentages from the actual values rather than relying only
    // on Recharts' optional `percent` label prop.
    const pieTotal = data.reduce((total, item) => {
      const value = Number(item[yKey])
      return total + (Number.isFinite(value) && value > 0 ? value : 0)
    }, 0)

    const renderPercentageLabel = (props: any) => {
      const cx = Number(props.cx)
      const cy = Number(props.cy)
      const midAngle = Number(props.midAngle)
      const innerRadius = Number(props.innerRadius ?? 0)
      const outerRadius = Number(props.outerRadius ?? 0)
      const sliceValue = Number(props.value ?? props.payload?.[yKey])
      const suppliedPercent = Number(props.percent)
      const percent = Number.isFinite(suppliedPercent)
        ? suppliedPercent
        : pieTotal > 0 && Number.isFinite(sliceValue)
          ? sliceValue / pieTotal
          : 0

      if (
        ![cx, cy, midAngle, innerRadius, outerRadius, percent].every(Number.isFinite) ||
        percent < 0.025
      ) {
        return null
      }

      const radius = innerRadius + (outerRadius - innerRadius) * 0.58
      const angle = (-midAngle * Math.PI) / 180
      const x = cx + radius * Math.cos(angle)
      const y = cy + radius * Math.sin(angle)

      return (
        <text
          x={x}
          y={y}
          fill="#FFFFFF"
          stroke="rgba(15, 23, 42, 0.28)"
          strokeWidth={2}
          paintOrder="stroke"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={14}
          fontWeight={800}
          style={{ pointerEvents: "none" }}
        >
          {(percent * 100).toFixed(1)}%
        </text>
      )
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey={yKey}
            nameKey={xKey}
            cx="50%"
            cy="44%"
            innerRadius={type === "donut" ? 76 : 0}
            outerRadius={145}
            paddingAngle={4}
            stroke="#FFFFFF"
            strokeWidth={2}
            label={renderPercentageLabel as any}
            labelLine={false}
          >
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Pie>
          {tooltip}
          <Legend
            verticalAlign="bottom"
            wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
    )
  }

  // Radar chart
  if (type === "radar") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#E2E8F0" />
          <PolarAngleAxis
            dataKey={xKey}
            tick={{ fontSize: 11, fill: "#64748B" }}
          />
          <PolarRadiusAxis tick={{ fontSize: 9 }} />
          <Radar
            dataKey={yKey}
            stroke={color}
            fill={color}
            fillOpacity={0.28}
            strokeWidth={3}
          />
          {tooltip}
        </RadarChart>
      </ResponsiveContainer>
    )
  }

  // Treemap
  if (type === "treemap") {
    const treeData = data.map((item) => ({
      name: getDisplayLabel(item[xKey]),
      size: Number(item[yKey]) || 0,
    }))

    return (
      <ResponsiveContainer width="100%" height="100%">
        <Treemap
          data={treeData}
          dataKey="size"
          nameKey="name"
          stroke="#FFFFFF"
          fill={color}
        >
          {treeData.map((_, index) => (
            <Cell
              key={index}
              fill={CHART_COLORS[index % CHART_COLORS.length]}
            />
          ))}
          {tooltip}
        </Treemap>
      </ResponsiveContainer>
    )
  }

  // Line chart
  if (type === "line") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 12, right: 18, bottom: 42, left: 18 }}
        >
          {grid}
          {xAxis}
          {yAxis}
          {tooltip}
          <Line
            type="monotone"
            dataKey={yKey}
            stroke={color}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
            dot={{
              fill: color,
              stroke: "#FFFFFF",
              strokeWidth: 2,
              r: 5,
            }}
            activeDot={{
              r: 8,
              stroke: "#FFFFFF",
              strokeWidth: 3,
            }}
            animationDuration={900}
          />
        </LineChart>
      </ResponsiveContainer>
    )
  }

  // Area chart
  if (type === "area") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 12, right: 18, bottom: 42, left: 18 }}
        >
          {grid}
          {xAxis}
          {yAxis}
          {tooltip}
          <Area
            type="monotone"
            dataKey={yKey}
            stroke={color}
            fill={color}
            fillOpacity={0.20}
            strokeWidth={3.5}
            activeDot={{ r: 7 }}
            animationDuration={900}
          />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  // Bar, horizontal bar, and stacked bar
  if (
    type === "bar" ||
    type === "horizontal_bar" ||
    type === "stacked_bar"
  ) {
    const horizontal = type === "horizontal_bar"

    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ left: horizontal ? 28 : 18, right: 16, bottom: horizontal ? 18 : 42, top: 14 }}
        >
          {grid}

          {horizontal ? (
            <>
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: "#64748B" }}
              >
                <Label value={getYAxisLabel(chart)} position="insideBottom" offset={-22} fill="#64748B" fontSize={11} />
              </XAxis>
              <YAxis
                type="category"
                dataKey={xKey}
                width={95}
                tick={{ fontSize: 11, fill: "#64748B" }}
              >
                <Label value={getXAxisLabel(chart)} angle={-90} position="insideLeft" offset={8} fill="#64748B" fontSize={11} style={{ textAnchor: "middle" }} />
              </YAxis>
            </>
          ) : (
            <>
              {xAxis}
              {yAxis}
            </>
          )}

          {tooltip}

          <Bar
            dataKey={yKey}
            radius={horizontal ? [0, 7, 7, 0] : [7, 7, 0, 0]}
            maxBarSize={48}
            animationDuration={900}
          >
            {data.map((_, index) => (
              <Cell
                key={index}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    )
  }

  return (
    <div className="chart-empty">
      Chart type "{type}" is not supported by this renderer yet.
    </div>
  )
}

// ---------------------------------------------------------
// MAIN DASHBOARD CHARTS COMPONENT
// ---------------------------------------------------------

export default function DynamicCharts({
  charts,
  filters,
}: DynamicChartsProps) {
  const [activeSheet, setActiveSheet] = useState(0)

  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >({})

  const [rangeFilters, setRangeFilters] = useState<
    Record<string, RangeValue>
  >({})

  const [dateFilters, setDateFilters] = useState<
    Record<string, RangeValue>
  >({})

  const [filtersOpen, setFiltersOpen] = useState(true)

  // Filter panel controls
  const [filterSearch, setFilterSearch] = useState("")
  const [collapsedFilters, setCollapsedFilters] = useState<
    Record<string, boolean>
  >({})

  // Divide charts into compact sheets of four charts each.
  const sheets = useMemo(() => {
    const result: ChartDefinition[][] = []

    for (let i = 0; i < charts.length; i += 4) {
      result.push(charts.slice(i, i + 4))
    }

    return result
  }, [charts])

  const sheetNames = [
    "Overview",
    "Trends",
    "Categories",
    "Deep Analysis",
  ]

  const currentCharts = sheets[activeSheet] || []

  // -------------------------------------------------------
  // APPLY FILTERS TO CHART DATA
  // -------------------------------------------------------

  const filteredCharts = useMemo(() => {
    return currentCharts.map((chart) => {
      let filteredData = [...(chart.data || [])]

      const xKey = getXAxisKey(chart)
      const yKey = getYAxisKey(chart)

      const xColumn = chart.x_axis?.column
      const selectedValues = xColumn
        ? selectedFilters[xColumn]
        : undefined

      if (selectedValues?.length) {
        filteredData = filteredData.filter((row) =>
          selectedValues.includes(String(row[xKey]))
        )
      }

      const numericColumn = chart.y_axis?.column
      const numericRange = numericColumn
        ? rangeFilters[numericColumn]
        : undefined

      if (numericRange) {
        filteredData = filteredData.filter((row) => {
          const value = Number(row[yKey])

          if (!Number.isFinite(value)) return false

          const min =
            numericRange.min === ""
              ? -Infinity
              : Number(numericRange.min)

          const max =
            numericRange.max === ""
              ? Infinity
              : Number(numericRange.max)

          return value >= min && value <= max
        })
      }

      const dateColumn = chart.x_axis?.column
      const dateRange = dateColumn
        ? dateFilters[dateColumn]
        : undefined

      if (dateRange) {
        filteredData = filteredData.filter((row) => {
          const timestamp = new Date(String(row[xKey])).getTime()

          if (!Number.isFinite(timestamp)) return false

          const min = dateRange.min
            ? new Date(dateRange.min).getTime()
            : -Infinity

          const max = dateRange.max
            ? new Date(dateRange.max).getTime() + 86400000
            : Infinity

          return timestamp >= min && timestamp <= max
        })
      }

      return {
        ...chart,
        filteredData,
      }
    })
  }, [
    currentCharts,
    selectedFilters,
    rangeFilters,
    dateFilters,
  ])

  // -------------------------------------------------------
  // FILTER HANDLERS
  // -------------------------------------------------------

  const handleCategoryChange = (
    column: string,
    value: string
  ) => {
    setSelectedFilters((previous) => {
      const current = previous[column] || []

      const updated = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]

      return {
        ...previous,
        [column]: updated,
      }
    })
  }

  const clearSingleFilter = (column: string) => {
    setSelectedFilters((previous) => {
      const updated = { ...previous }
      delete updated[column]
      return updated
    })

    setRangeFilters((previous) => {
      const updated = { ...previous }
      delete updated[column]
      return updated
    })

    setDateFilters((previous) => {
      const updated = { ...previous }
      delete updated[column]
      return updated
    })
  }

  const clearFilters = () => {
    setSelectedFilters({})
    setRangeFilters({})
    setDateFilters({})
  }

  const toggleFilterGroup = (column: string) => {
    setCollapsedFilters((previous) => ({
      ...previous,
      [column]: !previous[column],
    }))
  }

  // -------------------------------------------------------
  // ACTIVE FILTER INFORMATION
  // -------------------------------------------------------

  const hasActiveFilters =
    Object.values(selectedFilters).some(
      (values) => values.length > 0
    ) ||
    Object.values(rangeFilters).some(
      (range) => range.min !== "" || range.max !== ""
    ) ||
    Object.values(dateFilters).some(
      (range) => range.min !== "" || range.max !== ""
    )

  const activeFilterCount = useMemo(() => {
    const categoryCount = Object.values(selectedFilters).filter(
      (values) => values.length > 0
    ).length

    const numericCount = Object.values(rangeFilters).filter(
      (range) => range.min !== "" || range.max !== ""
    ).length

    const dateCount = Object.values(dateFilters).filter(
      (range) => range.min !== "" || range.max !== ""
    ).length

    return categoryCount + numericCount + dateCount
  }, [selectedFilters, rangeFilters, dateFilters])

  const filteredFilters = useMemo(() => {
    const search = filterSearch.trim().toLowerCase()

    if (!search) return filters

    return filters.filter((filter) => {
      return (
        filter.column.toLowerCase().includes(search) ||
        filter.label.toLowerCase().includes(search)
      )
    })
  }, [filters, filterSearch])

  // -------------------------------------------------------
  // EMPTY CHART STATE
  // -------------------------------------------------------

  if (charts.length === 0) {
    return (
      <div className="dashboard-no-charts">
        No visualizations are available for this dataset.
      </div>
    )
  }

  // -------------------------------------------------------
  // MAIN RENDER
  // -------------------------------------------------------

  return (
    <div className="dashboard-workspace">
      <div className="dashboard-sheet-area">

        {/* SHEET NAVIGATION */}
        <div className="sheet-navigation">
          <div className="sheet-tabs">
            {sheets.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveSheet(index)}
                className={`sheet-tab ${
                  activeSheet === index ? "active" : ""
                }`}
              >
                Sheet {index + 1}
                <span>
                  {sheetNames[index] || `Analysis ${index + 1}`}
                </span>
              </button>
            ))}
          </div>

          <div className="sheet-controls">
            <button
              className="sheet-arrow"
              disabled={activeSheet === 0}
              onClick={() => setActiveSheet((value) => value - 1)}
              aria-label="Previous sheet"
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              {activeSheet + 1} / {sheets.length}
            </span>

            <button
              className="sheet-arrow"
              disabled={activeSheet === sheets.length - 1}
              onClick={() => setActiveSheet((value) => value + 1)}
              aria-label="Next sheet"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>

        {/* CHARTS */}
        <div className="chart-grid">
          {filteredCharts.map((chart, index) => {
            const Icon = getChartIcon(chart.chart_type)

            const chartColor =
              CHART_COLORS[
                (activeSheet * 4 + index) % CHART_COLORS.length
              ]

            return (
              <article
                key={chart.chart_id}
                className="chart-card"
                style={{
                  height: 540,
                  minHeight: 540,
                  alignSelf: "stretch",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  className="chart-card-heading"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    textAlign: "center",
                  }}
                >
                  <div style={{ width: "100%", textAlign: "center" }}>
                    <h3 style={{ textAlign: "center" }}>{chart.title}</h3>
                    <p style={{ textAlign: "center" }}>
                      {chart.description || "Dataset visualization"}
                    </p>
                  </div>

                  <div
                    className="chart-icon"
                    style={{
                      color: chartColor,
                      backgroundColor: `${chartColor}14`,
                      position: "absolute",
                      right: 0,
                      top: 0,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                </div>

                <div
                  className="chart-canvas"
                  style={{
                    height: 455,
                    minHeight: 455,
                    minWidth: 0,
                    flex: "1 1 auto",
                    width: "100%",
                  }}
                >
                  <DynamicChart
                    chart={chart}
                    data={chart.filteredData}
                    color={chartColor}
                  />
                </div>

              </article>
            )
          })}
        </div>

        <div className="sheet-footer">
          Showing {currentCharts.length} of {charts.length} visualizations
        </div>
      </div>

      {/* ---------------------------------------------------
          TABLEAU / POWER BI INSPIRED FILTER PANEL
      --------------------------------------------------- */}
      <aside
        className={`dashboard-filter-panel ${
          filtersOpen ? "" : "collapsed"
        }`}
        style={{
          background: "#FFFFFF",
          border: "1px solid #E5EAF1",
          borderRadius: "16px",
          boxShadow: "0 4px 18px rgba(15, 23, 42, 0.045)",
          overflow: "hidden",
        }}
      >
        {/* PANEL HEADER */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <SlidersHorizontal size={18} />
            </div>
            {filtersOpen && (
              <div className="min-w-0">
                <h3 className="text-sm font-bold tracking-tight text-slate-900">
                  Filters
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Refine the data displayed in your charts
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((value) => !value)}
            aria-label="Toggle filters"
            title={filtersOpen ? "Collapse filters" : "Expand filters"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>

        {filtersOpen && (
          <>
            {/* ACTIVE FILTER SUMMARY */}
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Available filters
                    <span className="ml-2 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                      {filters.length}
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {activeFilterCount} {activeFilterCount === 1 ? "filter" : "filters"} applied
                  </p>
                </div>

                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!hasActiveFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw size={12} />
                  Reset all
                </button>
              </div>

              {hasActiveFilters && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {Object.entries(selectedFilters).flatMap(([column, values]) =>
                    values.length > 0 ? (
                      <span key={column} className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                        {column}: {values.length}
                      </span>
                    ) : []
                  )}
                  {Object.entries(rangeFilters).map(([column, range]) =>
                    range.min !== "" || range.max !== "" ? (
                      <span key={column} className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-semibold text-violet-700">
                        {column}: range
                      </span>
                    ) : null
                  )}
                  {Object.entries(dateFilters).map(([column, range]) =>
                    range.min !== "" || range.max !== "" ? (
                      <span key={column} className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                        {column}: dates
                      </span>
                    ) : null
                  )}
                </div>
              )}
            </div>

            {/* SEARCH */}
            {filters.length > 0 && (
              <div className="border-b border-slate-100 px-4 py-3">
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Find a filter
                </label>
                <div className="relative">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={filterSearch}
                    onChange={(event) => setFilterSearch(event.target.value)}
                    placeholder="Search fields..."
                    aria-label="Search dashboard filters"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                  />
                  {filterSearch && (
                    <button
                      type="button"
                      onClick={() => setFilterSearch("")}
                      aria-label="Clear filter search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* FILTER FIELD CARDS */}
            <div className="max-h-[calc(100vh-330px)] space-y-3 overflow-y-auto bg-slate-100/70 p-3.5">
              {filteredFilters.map((filter) => {
                const selectedValues = selectedFilters[filter.column] || []
                const selectedCount = selectedValues.length
                const range = rangeFilters[filter.column]
                const dateRange = dateFilters[filter.column]
                const isActive =
                  selectedCount > 0 ||
                  Boolean(range?.min || range?.max) ||
                  Boolean(dateRange?.min || dateRange?.max)
                const isCollapsed = collapsedFilters[filter.column] === true

                return (
                  <section
                    key={filter.column}
                    className={`overflow-hidden rounded-xl border-2 bg-white transition-all duration-200 ${
                      isActive
                        ? "border-blue-300 bg-blue-50/30 shadow-md shadow-blue-100/70 ring-1 ring-blue-100"
                        : "border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md"
                    }`}
                  >
                    {/* FIELD TITLE */}
                    <button
                      type="button"
                      onClick={() => toggleFilterGroup(filter.column)}
                      aria-expanded={!isCollapsed}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition ${
                        isActive ? "bg-blue-50/60" : "bg-slate-50/70 hover:bg-slate-100/80"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${isActive ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"}`}>
                          {filter.filter_type === "date_range" ? (
                            <CalendarDays size={14} />
                          ) : filter.filter_type === "numeric_range" ? (
                            <SlidersHorizontal size={14} />
                          ) : (
                            <Filter size={14} />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="truncate text-xs font-bold text-slate-800">
                              {filter.column}
                            </h4>
                            {isActive && (
                              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700">
                                {selectedCount > 0 ? `${selectedCount} selected` : "Applied"}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-1 text-[10px] leading-4 text-slate-500">
                            {filter.label}
                          </p>
                        </div>
                      </div>
                      <ChevronDown size={15} className={`shrink-0 text-slate-400 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} />
                    </button>

                    {!isCollapsed && (
                      <div className={`border-t px-4 py-3.5 ${
                          isActive ? "border-blue-100 bg-white" : "border-slate-100 bg-white"
                        }`}>
                        {/* CATEGORY FILTER */}
                        {filter.filter_type === "multi_select" && (
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Select values
                              </span>
                              {selectedCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => clearSingleFilter(filter.column)}
                                  className="text-[10px] font-semibold text-blue-600 hover:text-blue-800"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                            <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                              {filter.options?.map((option) => {
                                const checked = selectedValues.includes(option)
                                return (
                                  <label
                                    key={option}
                                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 transition ${
                                      checked
                                        ? "bg-blue-50 text-blue-800"
                                        : "text-slate-600 hover:bg-slate-50"
                                    }`}
                                  >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => handleCategoryChange(filter.column, option)}
                                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-blue-600"
                                      />
                                      <span className="truncate text-[11px] font-medium">{option}</span>
                                    </span>
                                    {checked && <Check size={13} className="shrink-0 text-blue-600" />}
                                  </label>
                                )
                              })}
                              {(!filter.options || filter.options.length === 0) && (
                                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                                  No options available.
                                </p>
                              )}
                            </div>
                          </div>
                        )}

                        {/* NUMERIC RANGE FILTER */}
                        {filter.filter_type === "numeric_range" && (() => {
                          const rawMin = Number(filter.min)
                          const rawMax = Number(filter.max)
                          const domainMin = Number.isFinite(rawMin) ? rawMin : 0
                          const domainMax = Number.isFinite(rawMax) ? rawMax : 100
                          const safeMax = Math.max(domainMax, domainMin)

                          const currentRange = rangeFilters[filter.column] || {
                            min: "",
                            max: "",
                          }

                          const selectedMin =
                            currentRange.min === ""
                              ? domainMin
                              : Math.min(
                                  Math.max(Number(currentRange.min), domainMin),
                                  safeMax
                                )

                          const selectedMax =
                            currentRange.max === ""
                              ? safeMax
                              : Math.min(
                                  Math.max(Number(currentRange.max), domainMin),
                                  safeMax
                                )

                          const displayMin = Math.min(selectedMin, selectedMax)
                          const displayMax = Math.max(selectedMin, selectedMax)

                          const updateMinimum = (value: string) => {
                            const nextMin = Number(value)
                            setRangeFilters((previous) => ({
                              ...previous,
                              [filter.column]: {
                                min: value,
                                max:
                                  previous[filter.column]?.max === undefined
                                    ? ""
                                    : String(
                                        Math.max(
                                          nextMin,
                                          Number(previous[filter.column].max)
                                        )
                                      ),
                              },
                            }))
                          }

                          const updateMaximum = (value: string) => {
                            const nextMax = Number(value)
                            setRangeFilters((previous) => ({
                              ...previous,
                              [filter.column]: {
                                min:
                                  previous[filter.column]?.min === undefined
                                    ? ""
                                    : String(
                                        Math.min(
                                          Number(previous[filter.column].min),
                                          nextMax
                                        )
                                      ),
                                max: value,
                              },
                            }))
                          }

                          return (
                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Value range
                                </span>
                                {isActive && (
                                  <button
                                    type="button"
                                    onClick={() => clearSingleFilter(filter.column)}
                                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>

                              <div className="mb-3 rounded-lg bg-slate-50 px-3 py-3">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    Selected range
                                  </span>
                                  <span className="text-[11px] font-bold tabular-nums text-blue-700">
                                    {new Intl.NumberFormat("en-US", {
                                      maximumFractionDigits: 2,
                                    }).format(displayMin)}
                                    {" – "}
                                    {new Intl.NumberFormat("en-US", {
                                      maximumFractionDigits: 2,
                                    }).format(displayMax)}
                                  </span>
                                </div>

                                <div className="space-y-3">
                                  <div>
                                    <label
                                      htmlFor={`range-min-slider-${filter.column}`}
                                      className="mb-1 block text-[10px] text-slate-500"
                                    >
                                      Minimum value
                                    </label>
                                    <input
                                      id={`range-min-slider-${filter.column}`}
                                      type="range"
                                      min={domainMin}
                                      max={displayMax}
                                      step="any"
                                      value={displayMin}
                                      onChange={(event) => {
                                        const nextMin = Number(event.target.value)
                                        setRangeFilters((previous) => ({
                                          ...previous,
                                          [filter.column]: {
                                            min: String(nextMin),
                                            max: String(displayMax),
                                          },
                                        }))
                                      }}
                                      aria-label={`Minimum ${filter.label}`}
                                      className="h-5 w-full cursor-pointer"
                                      style={{
                                        display: "block",
                                        opacity: 1,
                                        visibility: "visible",
                                        height: 24,
                                        background: "transparent",
                                        accentColor: "#2563EB",
                                        cursor: "pointer",
                                      }}
                                    />
                                  </div>

                                  <div>
                                    <label
                                      htmlFor={`range-max-slider-${filter.column}`}
                                      className="mb-1 block text-[10px] text-slate-500"
                                    >
                                      Maximum value
                                    </label>
                                    <input
                                      id={`range-max-slider-${filter.column}`}
                                      type="range"
                                      min={displayMin}
                                      max={safeMax}
                                      step="any"
                                      value={displayMax}
                                      onChange={(event) => {
                                        const nextMax = Number(event.target.value)
                                        setRangeFilters((previous) => ({
                                          ...previous,
                                          [filter.column]: {
                                            min: String(displayMin),
                                            max: String(nextMax),
                                          },
                                        }))
                                      }}
                                      aria-label={`Maximum ${filter.label}`}
                                      className="h-5 w-full cursor-pointer"
                                      style={{
                                        display: "block",
                                        opacity: 1,
                                        visibility: "visible",
                                        height: 24,
                                        background: "transparent",
                                        accentColor: "#2563EB",
                                        cursor: "pointer",
                                      }}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label
                                    htmlFor={`min-${filter.column}`}
                                    className="mb-1.5 block text-[10px] font-semibold text-slate-500"
                                  >
                                    Minimum
                                  </label>
                                  <input
                                    id={`min-${filter.column}`}
                                    type="number"
                                    min={domainMin}
                                    max={displayMax}
                                    step="any"
                                    placeholder={String(filter.min ?? "Min")}
                                    value={currentRange.min}
                                    onChange={(event) => {
                                      const value = event.target.value
                                      if (value === "") {
                                        setRangeFilters((previous) => ({
                                          ...previous,
                                          [filter.column]: {
                                            ...previous[filter.column],
                                            min: "",
                                          },
                                        }))
                                      } else {
                                        updateMinimum(value)
                                      }
                                    }}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                                  />
                                </div>

                                <div>
                                  <label
                                    htmlFor={`max-${filter.column}`}
                                    className="mb-1.5 block text-[10px] font-semibold text-slate-500"
                                  >
                                    Maximum
                                  </label>
                                  <input
                                    id={`max-${filter.column}`}
                                    type="number"
                                    min={displayMin}
                                    max={safeMax}
                                    step="any"
                                    placeholder={String(filter.max ?? "Max")}
                                    value={currentRange.max}
                                    onChange={(event) => {
                                      const value = event.target.value
                                      if (value === "") {
                                        setRangeFilters((previous) => ({
                                          ...previous,
                                          [filter.column]: {
                                            ...previous[filter.column],
                                            max: "",
                                          },
                                        }))
                                      } else {
                                        updateMaximum(value)
                                      }
                                    }}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                                  />
                                </div>
                              </div>
                            </div>
                          )
                        })()}

                        {/* DATE RANGE FILTER */}
                        {filter.filter_type === "date_range" && (() => {
                          const toDateInputValue = (value: unknown): string => {
                            if (value === undefined || value === null || value === "") {
                              return ""
                            }

                            const parsed = new Date(String(value))
                            if (!Number.isFinite(parsed.getTime())) return ""

                            const year = parsed.getFullYear()
                            const month = String(parsed.getMonth() + 1).padStart(2, "0")
                            const day = String(parsed.getDate()).padStart(2, "0")
                            return `${year}-${month}-${day}`
                          }

                          const datasetStart = toDateInputValue(filter.min)
                          const datasetEnd = toDateInputValue(filter.max)
                          const selectedRange = dateFilters[filter.column] || {
                            min: "",
                            max: "",
                          }

                          const anchorDate = datasetEnd
                            ? new Date(`${datasetEnd}T12:00:00`)
                            : new Date()

                          const formatDate = (date: Date) => {
                            const year = date.getFullYear()
                            const month = String(date.getMonth() + 1).padStart(2, "0")
                            const day = String(date.getDate()).padStart(2, "0")
                            return `${year}-${month}-${day}`
                          }

                          const shiftDate = (date: Date, days: number) => {
                            const next = new Date(date)
                            next.setDate(next.getDate() + days)
                            return next
                          }

                          const shiftMonths = (date: Date, months: number) => {
                            const next = new Date(date)
                            const originalDay = next.getDate()
                            next.setDate(1)
                            next.setMonth(next.getMonth() + months)
                            const lastDay = new Date(
                              next.getFullYear(),
                              next.getMonth() + 1,
                              0
                            ).getDate()
                            next.setDate(Math.min(originalDay, lastDay))
                            return next
                          }

                          const clampToDataset = (startDate: Date, endDate: Date) => {
                            const lowerBound = datasetStart
                              ? new Date(`${datasetStart}T00:00:00`)
                              : startDate
                            const upperBound = datasetEnd
                              ? new Date(`${datasetEnd}T12:00:00`)
                              : endDate

                            const boundedStart =
                              startDate < lowerBound ? lowerBound : startDate
                            const boundedEnd =
                              endDate > upperBound ? upperBound : endDate

                            return {
                              min: formatDate(boundedStart),
                              max: formatDate(
                                boundedEnd < boundedStart ? boundedStart : boundedEnd
                              ),
                            }
                          }

                          const applyPreset = (preset: string) => {
                            if (preset === "All dates") {
                              clearSingleFilter(filter.column)
                              return
                            }

                            let startDate = new Date(anchorDate)
                            const endDate = new Date(anchorDate)

                            if (preset === "Last 7 days") {
                              startDate = shiftDate(anchorDate, -6)
                            } else if (preset === "Last 30 days") {
                              startDate = shiftDate(anchorDate, -29)
                            } else if (preset === "This month") {
                              startDate = new Date(
                                anchorDate.getFullYear(),
                                anchorDate.getMonth(),
                                1
                              )
                            } else if (preset === "Last 3 months") {
                              startDate = shiftMonths(anchorDate, -2)
                              startDate.setDate(1)
                            } else if (preset === "This year") {
                              startDate = new Date(anchorDate.getFullYear(), 0, 1)
                            }

                            setDateFilters((previous) => ({
                              ...previous,
                              [filter.column]: clampToDataset(startDate, endDate),
                            }))
                          }

                          const presets = [
                            "Last 7 days",
                            "Last 30 days",
                            "This month",
                            "Last 3 months",
                            "This year",
                            "All dates",
                          ]

                          const isPresetActive = (preset: string) => {
                            if (preset === "All dates") {
                              return !selectedRange.min && !selectedRange.max
                            }

                            const currentStart = selectedRange.min
                            const currentEnd = selectedRange.max
                            if (!currentStart || !currentEnd) return false

                            const expected = (() => {
                              let startDate = new Date(anchorDate)
                              const endDate = new Date(anchorDate)

                              if (preset === "Last 7 days") startDate = shiftDate(anchorDate, -6)
                              else if (preset === "Last 30 days") startDate = shiftDate(anchorDate, -29)
                              else if (preset === "This month") {
                                startDate = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1)
                              } else if (preset === "Last 3 months") {
                                startDate = shiftMonths(anchorDate, -2)
                                startDate.setDate(1)
                              } else if (preset === "This year") {
                                startDate = new Date(anchorDate.getFullYear(), 0, 1)
                              }

                              return clampToDataset(startDate, endDate)
                            })()

                            return currentStart === expected.min && currentEnd === expected.max
                          }

                          return (
                            <div>
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Date range
                                </span>
                                {(selectedRange.min || selectedRange.max) && (
                                  <button
                                    type="button"
                                    onClick={() => clearSingleFilter(filter.column)}
                                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-800"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>

                              <div className="mb-3 grid grid-cols-2 gap-2">
                                <button
                                  type="button"
                                  onClick={() => applyPreset("All dates")}
                                  className={`rounded-lg border px-2 py-2 text-[10px] font-semibold transition ${
                                    isPresetActive("All dates")
                                      ? "border-blue-300 bg-blue-50 text-blue-700"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
                                  }`}
                                >
                                  All dates
                                </button>
                                <button
                                  type="button"
                                  onClick={() => applyPreset("Last 30 days")}
                                  className={`rounded-lg border px-2 py-2 text-[10px] font-semibold transition ${
                                    isPresetActive("Last 30 days")
                                      ? "border-blue-300 bg-blue-50 text-blue-700"
                                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"
                                  }`}
                                >
                                  Last 30 days
                                </button>
                              </div>

                              <div className="mb-3">
                                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Quick select
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {presets.filter((preset) => !["All dates", "Last 30 days"].includes(preset)).map((preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => applyPreset(preset)}
                                      className={`rounded-full border px-2.5 py-1.5 text-[10px] font-medium transition ${
                                        isPresetActive(preset)
                                          ? "border-blue-300 bg-blue-50 text-blue-700"
                                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                                <div className="mb-2 flex items-center gap-2">
                                  <CalendarDays size={13} className="text-blue-600" />
                                  <span className="text-[10px] font-semibold text-slate-600">
                                    Custom date range
                                  </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div className="min-w-0">
                                    <label
                                      htmlFor={`start-${filter.column}`}
                                      className="mb-1 block text-[10px] font-medium text-slate-500"
                                    >
                                      From
                                    </label>
                                    <input
                                      id={`start-${filter.column}`}
                                      type="date"
                                      min={datasetStart || undefined}
                                      max={selectedRange.max || datasetEnd || undefined}
                                      value={selectedRange.min}
                                      onChange={(event) => {
                                        const nextMin = event.target.value
                                        setDateFilters((previous) => {
                                          const current = previous[filter.column] || {
                                            min: "",
                                            max: "",
                                          }
                                          const nextMax =
                                            current.max && nextMin && current.max < nextMin
                                              ? nextMin
                                              : current.max

                                          return {
                                            ...previous,
                                            [filter.column]: {
                                              min: nextMin,
                                              max: nextMax,
                                            },
                                          }
                                        })
                                      }}
                                      className="w-full min-w-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-2 text-[10px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-50"
                                    />
                                  </div>

                                  <div className="min-w-0">
                                    <label
                                      htmlFor={`end-${filter.column}`}
                                      className="mb-1 block text-[10px] font-medium text-slate-500"
                                    >
                                      To
                                    </label>
                                    <input
                                      id={`end-${filter.column}`}
                                      type="date"
                                      min={selectedRange.min || datasetStart || undefined}
                                      max={datasetEnd || undefined}
                                      value={selectedRange.max}
                                      onChange={(event) => {
                                        const nextMax = event.target.value
                                        setDateFilters((previous) => {
                                          const current = previous[filter.column] || {
                                            min: "",
                                            max: "",
                                          }
                                          const nextMin =
                                            current.min && nextMax && current.min > nextMax
                                              ? nextMax
                                              : current.min

                                          return {
                                            ...previous,
                                            [filter.column]: {
                                              min: nextMin,
                                              max: nextMax,
                                            },
                                          }
                                        })
                                      }}
                                      className="w-full min-w-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-2 text-[10px] text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-50"
                                    />
                                  </div>
                                </div>

                                <p className="mt-2 text-[9px] leading-4 text-slate-400">
                                  Choose dates using the calendar controls or select a quick range above.
                                </p>
                              </div>
                            </div>
                          )
                        })()}

                        {!['multi_select', 'numeric_range', 'date_range'].includes(filter.filter_type) && (
                          <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">This filter type is not supported yet.</p>
                        )}
                      </div>
                    )}
                  </section>
                )
              })}

              {filteredFilters.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center">
                  <Search size={22} className="mb-2 text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600">No matching filters</p>
                  <p className="mt-1 text-[11px] text-slate-400">Try another search term.</p>
                </div>
              )}

              {filters.length === 0 && (
                <p className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-center text-xs text-slate-500">
                  No filters are available for this dataset.
                </p>
              )}
            </div>

            {/* PANEL STATUS */}
            <div className="flex items-center gap-2 border-t border-slate-100 bg-white px-4 py-3">
              <span className={`h-2 w-2 rounded-full ${hasActiveFilters ? "bg-blue-500" : "bg-emerald-500"}`} />
              <span className="text-[10px] font-medium text-slate-500">
                {hasActiveFilters
                  ? `${activeFilterCount} filter group(s) applied`
                  : "All dataset records are included"}
              </span>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
