
import { Bell, Search, UserCircle } from "lucide-react"

export default function Topbar() {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">

      {/* Page heading */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Business Overview
        </h2>
        <p className="text-xs text-slate-500">
          Welcome to your analytics workspace
        </p>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 md:flex">
          <Search size={17} className="text-slate-400" />
          <input
            placeholder="Search analytics..."
            className="w-40 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative text-slate-500 transition hover:text-blue-600"
        >
          <Bell size={20} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-blue-500" />
        </button>

        {/* User profile */}
        <div className="flex items-center gap-2 text-slate-700">
          <UserCircle size={28} className="text-slate-500" />
          <span className="hidden text-sm font-medium md:block">
            Analyst
          </span>
        </div>
      </div>
    </header>
  )
}
