
import { useState } from "react"

import DashboardLayout from "./components/layout/DashboardLayout"

import ProjectOverviewPage from "./pages/ProjectOverviewPage"
import UploadPage from "./pages/UploadPage"
import DashboardPage from "./pages/DashboardPage"
import MeetingInsightsPage from "./pages/MeetingInsightsPage"

function App() {
  const [activePage, setActivePage] = useState("overview")
  const [datasetId, setDatasetId] = useState<string | null>(null)
  const [datasetName, setDatasetName] = useState<string | null>(null)

  // Handle successful dataset upload
  const handleUploadComplete = (id: string, fileName: string) => {
    setDatasetId(id)
    setDatasetName(fileName)
    setActivePage("analytics")
  }

  // Render the selected page
  const renderPage = () => {
    switch (activePage) {
      case "overview":
        return (
          <ProjectOverviewPage
            onNavigate={setActivePage}
            hasDataset={Boolean(datasetId)}
          />
        )

      case "upload":
        return (
          <UploadPage
            onUploadComplete={handleUploadComplete}
          />
        )

      case "analytics":
        return datasetId ? (
          <DashboardPage datasetId={datasetId} />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm">
            <h1 className="text-2xl font-bold">
              Analytics Dashboard
            </h1>

            <p className="mt-3 text-slate-500">
              Please upload a dataset first to explore analytics.
            </p>

            <button
              onClick={() => setActivePage("upload")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Upload Dataset
            </button>
          </div>
        )

      case "meeting":
        return datasetId ? (
          <MeetingInsightsPage
            datasetId={datasetId}
            datasetName={datasetName ?? "Uploaded dataset"}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 shadow-sm">
            <h1 className="text-2xl font-bold">
              Meeting Insights
            </h1>

            <p className="mt-3 text-slate-500">
              Upload a dataset first to generate AI-powered meeting insights.
            </p>

            <button
              onClick={() => setActivePage("upload")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
              Upload Dataset
            </button>
          </div>
        )

      default:
        return (
          <ProjectOverviewPage
            onNavigate={setActivePage}
            hasDataset={Boolean(datasetId)}
          />
        )
    }
  }

  return (
    <DashboardLayout
      activePage={activePage}
      onNavigate={setActivePage}
    >
      {renderPage()}
    </DashboardLayout>
  )
}

export default App
