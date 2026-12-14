
import {
  UploadCloud,
  ChartNoAxesCombined,
  Sparkles,
  ArrowRight,
  Database,
  BrainCircuit,
  FileBarChart,
} from "lucide-react"

interface ProjectOverviewPageProps {
  onNavigate: (page: string) => void
  hasDataset: boolean
}

const capabilities = [
  {
    icon: Database,
    title: "Dataset Understanding",
    description:
      "Automatically explore columns, data types, missing values and dataset structure.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Interactive Analytics",
    description:
      "Discover patterns, trends, distributions and relationships through dynamic visualizations.",
  },
  {
    icon: BrainCircuit,
    title: "AI-Powered Analysis",
    description:
      "Use AI to interpret analytical results and identify meaningful findings.",
  },
  {
    icon: FileBarChart,
    title: "Meeting-Ready Insights",
    description:
      "Generate executive summaries, recommendations and talking points for meetings.",
  },
]

const workflow = [
  {
    number: "01",
    title: "Upload Dataset",
    description: "Upload your CSV or Excel file.",
  },
  {
    number: "02",
    title: "Explore Analytics",
    description: "Discover insights through interactive dashboards.",
  },
  {
    number: "03",
    title: "Generate Insights",
    description: "Get AI-powered findings and recommendations.",
  },
  {
    number: "04",
    title: "Prepare for Meetings",
    description: "Use clear talking points and reports.",
  },
]

export default function ProjectOverviewPage({
  onNavigate,
  hasDataset,
}: ProjectOverviewPageProps) {
  return (
    <div className="space-y-10 bg-white text-slate-900">

      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-8 md:p-12">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm">
            <Sparkles size={16} />
            AI-Powered Data Intelligence
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
            Turn Your Data Into
            <span className="block text-blue-600">
              Meaningful Decisions.
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
            InsightIQ is an AI-powered automated data analyst that
            transforms raw datasets into interactive analytics,
            actionable insights and meeting-ready intelligence.
          </p>

          <button
            onClick={() => onNavigate("upload")}
            className="mt-8 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            {hasDataset ? "Upload Another Dataset" : "Get Started"}
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Capabilities */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            What InsightIQ Can Do
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Everything you need to understand and communicate your data.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {capabilities.map((item) => {
            const Icon = item.icon

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >
                <div className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Icon size={23} />
                </div>

                <h3 className="text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Workflow */}
      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            How It Works
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Four simple steps from raw data to business intelligence.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {workflow.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200"
            >
              <p className="text-3xl font-bold text-blue-600">
                {step.number}
              </p>

              <h3 className="mt-4 font-semibold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick navigation */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Ready to Explore Your Data?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Start by uploading your dataset to InsightIQ.
            </p>
          </div>

          <button
            onClick={() => onNavigate("upload")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
          >
            <UploadCloud size={18} />
            Upload Dataset
          </button>
        </div>
      </section>

    </div>
  )
}
