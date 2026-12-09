
import type { ReactNode } from "react"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"

interface DashboardLayoutProps {
  children: ReactNode
  activePage: string
  onNavigate: (page: string) => void
}

export default function DashboardLayout({
  children,
  activePage,
  onNavigate,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
      />

      {/* Main application area */}
      <div className="ml-64 min-h-screen bg-white">

        {/* Top navigation */}
        <Topbar />

        {/* Page content */}
        <main className="min-h-[calc(100vh-5rem)] bg-white p-8">
          {children}
        </main>

      </div>
    </div>
  )
}
