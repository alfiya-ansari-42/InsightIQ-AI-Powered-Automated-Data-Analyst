
import {
  LayoutDashboard,
  UploadCloud,
  ChartNoAxesCombined,
  Presentation,
  Sparkles,
} from "lucide-react"

interface SidebarProps {
  activePage: string
  onNavigate: (page: string) => void
}

const navigation = [
  { name: "Project Overview", id: "overview", icon: LayoutDashboard },
  { name: "Upload Dataset", id: "upload", icon: UploadCloud },
  { name: "Analytics Dashboard", id: "analytics", icon: ChartNoAxesCombined },
  { name: "Meeting Insights", id: "meeting", icon: Presentation },
]

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-slate-200 bg-white text-slate-700">

      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-sm shadow-blue-200">
          <Sparkles className="h-6 w-6 text-white" />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide text-slate-900">
            InsightIQ
          </h1>
          <p className="text-xs text-slate-500">
            AI Data Intelligence
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = activePage === item.id

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                  active
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  size={19}
                  className={active ? "text-blue-600" : "text-slate-400"}
                />
                {item.name}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom section */}
      <div className="border-t border-slate-200 p-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
          <p className="text-xs font-semibold text-slate-800">
            InsightIQ
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            AI-powered business intelligence
          </p>
        </div>
      </div>
    </aside>
  )
}
