<div align="center">

# InsightIQ – AI-Powered Automated Data Analyst

**From a raw spreadsheet to a meeting-ready business report, automatically.**

![Python](https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white)
![Pandas](https://img.shields.io/badge/Data-pandas-150458?logo=pandas&logoColor=white)
![OpenAI](https://img.shields.io/badge/AI-OpenAI-412991?logo=openai&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Style-Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)

[Explore the walkthrough](#walkthrough-one-dataset-start-to-finish) ·
[View architecture](#the-big-picture) ·
[Run locally](#running-it-locally)

</div>

> **InsightIQ turns tabular data into business understanding.** Upload a CSV or Excel file, explore automatically generated analytics, and prepare a structured report with findings, risks, recommended actions and meeting talking points.

## At a glance

| Capability | What it does |
| --- | --- |
| **Automated profiling** | Summarises dataset structure, column types, missing values, duplicates and numeric distributions. |
| **AI-assisted understanding** | Interprets column meaning and analytical roles from the dataset profile. |
| **Dynamic analytics** | Calculates statistics, category breakdowns, correlations and time-series trends with Python. |
| **Interactive dashboard** | Organises recommended visualisations into Overview, Trends, Categories and Deep Analysis sheets. |
| **Meeting-ready insights** | Produces an executive summary, key findings, business assessment, actions and talking points. |
| **PDF export** | Uses the browser's print flow to save the complete report as a PDF. |

**Built with:** Python · FastAPI · pandas · OpenAI · React · TypeScript · Recharts


---

## The problem

Most teams have plenty of data and not enough time to analyse it. Someone exports a CSV, opens it in Excel, makes a few pivot tables, guesses which charts matter, and then tries to turn it all into something to say in Monday's meeting. That takes hours, needs analytics skills, and the result is different every time.

**InsightIQ automates that whole process.** You upload a dataset. The system works out what the data is about, analyses it, builds a dashboard, and writes a plain-English report with findings, risks, recommended actions and talking points for your meeting.

In this README I'll walk through the system the way a user sees it, one screen at a time. For each screen I'll explain what's happening in the code behind it. All screenshots use [`sample_data/Sample_dataset.csv`](sample_data/Sample_dataset.csv), a small dataset of 50 sales orders.

### Contents

- [The big picture](#the-big-picture)
- [Walkthrough: one dataset, start to finish](#walkthrough-one-dataset-start-to-finish)
  - [1. The landing page](#1-the-landing-page)
  - [2. Uploading a dataset](#2-uploading-a-dataset)
  - [3. The analysis pipeline runs](#3-the-analysis-pipeline-runs)
  - [4. The dashboard: KPIs and the overview sheet](#4-the-dashboard-kpis-and-the-overview-sheet)
  - [5. Trends and interactive filters](#5-trends-and-interactive-filters)
  - [6. Comparing categories](#6-comparing-categories)
  - [7. Deep analysis](#7-deep-analysis)
  - [8. From numbers to insights](#8-from-numbers-to-insights)
  - [9. The executive summary](#9-the-executive-summary)
  - [10. Key findings](#10-key-findings)
  - [11. Business assessment](#11-business-assessment)
  - [12. Recommended actions](#12-recommended-actions)
  - [13. Meeting preparation](#13-meeting-preparation)
  - [14. Data limitations](#14-data-limitations)
  - [15. Exporting the report](#15-exporting-the-report)
- [Design decisions](#design-decisions)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [Data handling and privacy](#data-handling-and-privacy)
- [Running it locally](#running-it-locally)
- [Testing and verification](#testing-and-verification)
- [Limitations and future work](#limitations-and-future-work)

---

## The big picture

InsightIQ has two parts:

- a **FastAPI backend** (Python) that reads the file, runs the analysis and talks to OpenAI, and
- a **React frontend** (TypeScript) that shows the dashboard and the report.

The backend works as a pipeline. Each stage is a separate service in `backend/app/services/`, and `dashboard_service.py` runs them in order:

```mermaid
flowchart LR
    A[Upload CSV / Excel] --> B[Dataset Service<br/>validate and save]
    B --> C[Profiling<br/>types, missing values, outliers]
    C --> D[AI Understanding<br/>what does each column mean?]
    C --> E[Analytics<br/>stats, correlations, trends]
    E --> F[KPIs]
    D --> G[Charts and Filters]
    E --> G
    E --> H[AI Insights<br/>findings, risks, actions]
    F --> H
    F --> I[Dashboard API]
    G --> I
    H --> I
    D --> I
    I --> J[React Frontend]
```

One idea shapes the whole design: **Python calculates the metrics, and the AI explains the evidence.** Quantitative results are calculated by the Python analytics pipeline before they are provided to the language model. This separation makes numerical claims easier to trace and verify; generated explanations should still be reviewed against the underlying results and business context.

Now let's follow a dataset through the system.

---

## Walkthrough: one dataset, start to finish

### 1. The landing page

When you open the app, you land on the **Project Overview**. It explains what InsightIQ does and shows the four-step flow: *upload → explore → generate insights → prepare for meetings*.

![Project Overview](docs/screenshots/01-project-overview.png)

**Behind the scenes:** there's no URL router. `App.tsx` keeps two pieces of state, which page is active and which dataset is loaded, and switches between four page components:

```tsx
const [activePage, setActivePage] = useState("overview")
const [datasetId, setDatasetId] = useState<string | null>(null)
```

The sidebar (`components/layout/Sidebar.tsx`) only changes `activePage`. The pages live in `frontend/src/pages/`: `ProjectOverviewPage`, `UploadPage`, `DashboardPage` and `MeetingInsightsPage`.

---

### 2. Uploading a dataset

Click **Upload Dataset** and you get a drag-and-drop area. It accepts CSV, XLSX and XLS files.

![Upload Dataset](docs/screenshots/02-upload-dataset.png)

**Behind the scenes:** `services/uploadService.ts` sends the file as `multipart/form-data` to the backend:

```ts
formData.append("file", file)
const response = await api.post("/api/datasets/upload", formData)
```

On the backend, `api/upload.py` receives the file and hands it to `dataset_service.process_dataset()`, which:

1. checks the extension (`.csv`, `.xlsx`, `.xls`) and makes sure the file isn't empty,
2. reads it with pandas. CSVs are read as UTF-8 first, with Latin-1 as a fallback, so files exported from older tools still work,
3. saves it in `backend/uploads/` under a new **UUID**, and
4. returns the `dataset_id` with the row and column counts.

Any problem with the file becomes a clean `400 Bad Request` with a readable message, not a server crash.

From now on, that `dataset_id` is all the frontend needs. Every later API call uses it.

---

### 3. The analysis pipeline runs

As soon as the upload finishes, the app switches to the **Analytics Dashboard** and shows a loading state while the backend works.

![Analyzing your dataset](docs/screenshots/03-analyzing-dataset.png)

**Behind the scenes:** the frontend makes one call, `GET /api/datasets/{id}/dashboard`. That endpoint runs the whole pipeline in `dashboard_service.py`:

```python
profiling     = profile_dataset(dataset_id)              # 1. what's in the file?
understanding = understand_dataset(dataset_id)           # 2. AI: what does it mean?
analytics     = analyze_dataset(dataset_id)              # 3. statistics and trends
kpis          = calculate_kpis(dataset_id)               # 4. headline numbers
insights      = generate_business_insights(dataset_id)   # 5. AI: what should we do?
charts        = generate_chart_recommendations(dataset_id)  # 6. what to visualise
```

Here's what each step does.

**Profiling** (`profiling_service.py`) is the "first look". For the whole file it counts rows, columns, missing cells, duplicate rows and memory usage. For every column it records the data type, missing values, unique values, sample values, and for numeric columns min, max, mean, median, standard deviation and an outlier count.

**AI understanding** (`understanding_service.py`) is where the AI comes in for the first time. The profile (summary statistics, not the raw rows) goes to OpenAI with a "business intelligence analyst" system prompt. The response is forced into a **Pydantic schema** with `client.chat.completions.parse(..., response_format=DatasetUnderstanding)`, so it always comes back in a predictable shape:

```python
class ColumnUnderstanding(BaseModel):
    column_name: str
    business_meaning: str
    data_role: Literal[...]          # e.g. measure, dimension, date, identifier
    analytical_importance: str
    recommended_charts: list[str]
    recommended_filters: list[str]
```

This is how InsightIQ handles *any* dataset without a hard-coded template. It doesn't need to know in advance that `Profit` is a measure and `Region` is a dimension, because the AI works that out.

**Analytics** (`analytics_service.py`) is plain pandas. It parses date columns, detects column types, and then calculates:
- numeric statistics,
- category breakdowns,
- correlations between numeric columns,
- dimension × measure totals (e.g. *Sales by Region*), and
- monthly time-series trends. For each measure it decides whether to **sum** it (e.g. sales, quantity) or **average** it (e.g. prices, rates), based on what the column represents.

The KPI and chart steps are covered in the next section, where you can see their results.

---

### 4. The dashboard: KPIs and the overview sheet

When the pipeline finishes, the dashboard appears.

![Dashboard – overview](docs/screenshots/04-dashboard-overview.png)

At the top is a row of **Key Performance Indicators**. Below it, the **Data Exploration** area shows the first sheet of charts. On the right is the **Filters** panel.

**Behind the scenes – KPIs:** `kpi_service.py` searches the column names for known business concepts using a list of aliases:

```python
COLUMN_ALIASES = {
    "revenue":  ["revenue", "sales_amount", "total_sales", "total_revenue", ...],
    "quantity": ["quantity", "units_sold", "units", "volume"],
    ...
}
```

If it finds the right columns, it calculates the matching KPIs (totals, averages, unique counts and so on). If a KPI *can't* be calculated, for example because there's no cost column for margin, it doesn't fail silently. It adds the KPI to an `unavailable_kpis` list with the reason, and that list is passed to the AI later.

**Behind the scenes – charts:** `chart_service.py` is the largest file in the project. It builds a long list of *candidate* charts from the analytics results:

| Generator | What it produces |
| --- | --- |
| `generate_dimension_charts` | bar / donut charts of a measure by category (e.g. *Total Sales by Ship Mode*) |
| `generate_time_charts` | line / area trends over time |
| `generate_scatter_charts` | relationships between two numeric columns |
| `generate_bubble_charts` | scatter with a third value as bubble size (e.g. *Sales vs Profit by Quantity*) |
| `generate_numeric_distribution_charts` | histograms |
| `generate_correlation_charts` | the strongest correlations |

Each candidate gets a priority. `prioritize_charts()` and `select_balanced_charts()` then pick a varied set, so the dashboard isn't twelve bar charts in a row. The chart type itself depends on the data. A breakdown with up to 4 categories becomes a donut, up to 6 a pie, up to 10 a bar chart, and anything larger a horizontal bar chart. Pie and donut charts are only used when every value is non-negative, because shares of a whole make no sense otherwise.

On the frontend, `DynamicCharts.tsx` draws them with **Recharts** and splits them into sheets of four: **Overview, Trends, Categories, Deep Analysis**.

---

### 5. Trends and interactive filters

The second sheet shows how things change over time, and also shows the filter panel in use. Five filters are active here (Ship Mode, Customer Name, Segment, Country and City), and every chart has updated to match.

![Dashboard – trends with filters](docs/screenshots/05-dashboard-trends-filters.png)

**Behind the scenes:** the filters are also generated automatically. `generate_filters()` in `chart_service.py` looks at each column, using the AI's column understanding:

- **date columns** get a date-range filter with quick picks (*Last 7 days, This month, Last 3 months, This year*) and a custom range,
- **categorical columns** get a searchable multi-select list of their values.

Filtering happens **in the browser**, not on the server. Each chart comes with its own data, and `DynamicCharts.tsx` filters those rows on the client:

```ts
let filteredData = [...(chart.data || [])]
// ...apply each active filter in turn
filteredData = filteredData.filter((row) => /* matches selection */)
```

So changing a filter is instant and doesn't send another request to the backend or to OpenAI.

---

### 6. Comparing categories

The **Categories** sheet compares the main measures (sales, quantity, profit) across a categorical column, here customer names, next to a sales-vs-profit scatter chart. In this screenshot the filters have been narrowed further by city and state.

![Dashboard – categories](docs/screenshots/06-dashboard-categories.png)

These charts come from `generate_dimension_charts`, using the *dimension × measure* totals that the analytics step already calculated. The chart service doesn't redo any maths. It only decides how to show results that already exist.

---

### 7. Deep analysis

The last sheet looks at relationships and distributions: *Sales vs Quantity*, *Quantity vs Profit*, and a histogram. Hover over any point to see its exact values.

![Dashboard – deep analysis](docs/screenshots/07-dashboard-deep-analysis.png)

These charts come from the scatter, distribution and correlation generators. They're useful for spotting outliers and checking whether two values really move together.

---

### 8. From numbers to insights

Charts show *what* happened, but a manager also wants to know *what it means* and *what to do next*. That's the job of the **Meeting Insights** page.

![Preparing the meeting report](docs/screenshots/08-meeting-report-loading.png)

![Preparing the meeting report – detail](docs/screenshots/09-meeting-report-loading-detail.png)

**Behind the scenes:** this is the second time the AI is used, and the most carefully controlled. `insights_service.py` works in two stages.

**Stage 1 – collect evidence.** `prepare_evidence()` gathers everything Python has *already calculated*: the dataset overview, column types, numeric statistics, category breakdowns, the top correlations, dimension and time-series summaries, the KPIs, and the KPIs that couldn't be calculated. Long lists are trimmed (top 10 per dimension, last 24 periods per time series) so the prompt stays small.

**Stage 2 – ask the AI to explain it.** The evidence goes to OpenAI with strict instructions:

```text
Explain every result in simple, everyday English. Write for a
business manager who may not have a technical background.

Do not assume that correlation proves causation.
Do not interpret missing business context as fact.
Do not invent explanations when the evidence does not provide them.
```

The system prompt goes further and includes a list of plain-language swaps (say *"went up"*, not *"increased substantially"*; *"is linked to"*, not *"demonstrates a correlation"*). The response is requested as a JSON object, so the frontend can show each section in its own layout.

---

### 9. The executive summary

The report opens with an overview: which file was analysed, how many findings, highlights, risks and actions were found, and a short **executive summary**.

![Meeting Insights – overview](docs/screenshots/10-meeting-insights-overview.png)

The report is split into six sections (**Overview, Key Findings, Assessment, Actions, Meeting Prep, Limitations**). You can move through them with the tabs or the *Previous / Next* buttons. This is all in `MeetingInsightsPage.tsx`. It uses the same `/dashboard` response as the dashboard page, so no extra request is needed.

---

### 10. Key findings

Each finding is a card with a **priority**, the **finding** in one sentence, the **supporting evidence** (the actual numbers) and the **business impact**.

![Key findings](docs/screenshots/11-key-findings.png)

Look at the supporting evidence lines, for example *"average Sales is 1,125.54 and median Sales is 438.24"*. Those values come straight from the pandas statistics. This is the "Python calculates, AI explains" rule in practice: every claim in the report can be traced back to a calculated number.

---

### 11. Business assessment

A balanced view: **positive highlights** on the left and **risks and concerns** on the right. Each risk has a priority, evidence and a recommended action.

![Business assessment](docs/screenshots/12-business-assessment.png)

One detail stands out here: the AI flagged a **data-quality problem** in the sample file. The `City` column actually contains state names (`Oregon`, `New York`, ...). Nobody told it to look for this. It noticed that the `City` and `State` summaries had the same values and counts. This is the kind of check a human analyst might easily skip.

---

### 12. Recommended actions

Concrete next steps. Each one explains **what to do**, **why it matters** and the **expected benefit**.

![Recommended actions](docs/screenshots/13-recommended-actions.png)

---

### 13. Meeting preparation

Talking points you can use in a meeting, each backed by supporting evidence, so you can answer when someone asks *"where does that number come from?"*

![Meeting preparation](docs/screenshots/14-meeting-prep.png)

---

### 14. Data limitations

The last section lists what the data *can't* tell you: the sample size, missing currency units, only one year of data, and the reminder that correlation is not causation.

![Data limitations](docs/screenshots/15-data-limitations.png)

This section is deliberate. An automated analyst that sounds confident about everything is risky. Stating the limits openly makes the rest of the report easier to trust.

---

### 15. Exporting the report

The **Export Full Report** button on the overview saves the whole report as a PDF. Here is the real output for the sample dataset:

📄 **[docs/report/InsightIQ_Sample_Report.pdf](docs/report/InsightIQ_Sample_Report.pdf)**

**Behind the scenes:** there's no PDF library involved. `MeetingInsightsPage.tsx` switches into a print mode that expands all sections, then calls `window.print()`. Tailwind `print:` classes (`print:break-inside-avoid`, `print:text-xs`, ...) control the page layout, so cards don't break across pages. The user picks *Save as PDF* in the browser's print dialog.

And that's the full journey: **one upload, one API call, and you go from a raw CSV to a dashboard and a report you can bring to a meeting.**

---

## Design decisions

A few choices that shape how the system works:

- **Separate calculation from interpretation.** Python and pandas calculate the quantitative results; the language model interprets the prepared evidence. This improves traceability, but AI-generated explanations still require review.
- **Structured AI output.** Dataset understanding uses a Pydantic `response_format`, and insights use JSON mode. The frontend always gets fields it can render, not free text it has to parse.
- **Limit what is sent to the AI.** The pipeline sends a dataset profile and calculated evidence rather than intentionally sending the complete dataset rows. The profile includes sample values, however, so those values may also be included in the AI request. Review or redact sensitive fields before using real or confidential data.
- **One endpoint for the UI.** `/dashboard` returns everything in a single response, while the individual endpoints (`/profile`, `/kpis`, `/insights`...) stay available for debugging or reuse.
- **Filtering on the client.** Charts carry their own data, so filters update instantly without another backend or AI call.
- **No fixed template.** Column roles, KPIs, charts and filters all come from the data itself, so the same pipeline works for sales, HR, marketing or any other tabular dataset.

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Python, FastAPI, Uvicorn, pandas, NumPy, openpyxl, xlrd |
| **AI** | OpenAI Python SDK, Pydantic (structured outputs) |
| **Frontend** | React 19, TypeScript, Vite |
| **UI** | Tailwind CSS 4, shadcn/ui, Lucide icons |
| **Charts** | Recharts |
| **HTTP** | Axios |

---

## Project structure

```
insightiq/
├── backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI app, CORS, router registration
│   │   ├── api/                          # One router per feature
│   │   │   ├── upload.py                 # POST /api/datasets/upload
│   │   │   ├── profiling.py              # GET  /api/datasets/{id}/profile
│   │   │   ├── understanding.py          # GET  /api/datasets/{id}/understanding
│   │   │   ├── analytics.py              # GET  /api/datasets/{id}/analytics
│   │   │   ├── kpis.py                   # GET  /api/datasets/{id}/kpis
│   │   │   ├── charts.py                 # GET  /api/datasets/{id}/charts
│   │   │   ├── insights.py               # GET  /api/datasets/{id}/insights
│   │   │   └── dashboard.py              # GET  /api/datasets/{id}/dashboard
│   │   ├── services/                     # The pipeline stages
│   │   │   ├── dataset_service.py        # Validate, read and save uploads
│   │   │   ├── profiling_service.py      # Dataset and column profiling
│   │   │   ├── understanding_service.py  # AI dataset understanding
│   │   │   ├── analytics_service.py      # Statistics, correlations, trends
│   │   │   ├── kpi_service.py            # KPI detection and calculation
│   │   │   ├── chart_service.py          # Chart candidates, selection, filters
│   │   │   ├── insights_service.py       # Evidence collection and AI insights
│   │   │   └── dashboard_service.py      # Runs the full pipeline
│   │   └── schemas/                      # Pydantic models
│   ├── uploads/                          # Uploaded datasets (git-ignored)
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── App.tsx                       # Page switching and dataset state
│       ├── pages/                        # Overview, Upload, Dashboard, Meeting Insights
│       ├── components/
│       │   ├── dashboard/                # KPICards, DynamicCharts (charts, sheets, filters)
│       │   ├── layout/                   # Sidebar, Topbar, DashboardLayout
│       │   └── ui/                       # shadcn/ui components
│       ├── services/                     # Axios client and API calls
│       └── types/                        # TypeScript types for API responses
│
├── docs/
│   ├── screenshots/                      # Images used in this README
│   └── report/InsightIQ_Sample_Report.pdf
│
├── sample_data/
│   ├── Sample_dataset.csv                # Dataset used in the walkthrough
│   └── insightiq_sample_sales.csv        # A second dataset to try
│
└── README.md
```

---

## API reference

Interactive docs are available at **http://localhost:8000/docs** while the backend is running.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Welcome / status |
| `GET` | `/health` | Health check |
| `POST` | `/api/datasets/upload` | Upload a file (form field `file`) → returns `dataset_id` |
| `GET` | `/api/datasets/{dataset_id}/profile` | Dataset and column profile |
| `GET` | `/api/datasets/{dataset_id}/understanding` | AI dataset understanding |
| `GET` | `/api/datasets/{dataset_id}/analytics` | Statistical analysis |
| `GET` | `/api/datasets/{dataset_id}/kpis` | Calculated KPIs |
| `GET` | `/api/datasets/{dataset_id}/charts` | Chart recommendations and filters |
| `GET` | `/api/datasets/{dataset_id}/insights` | AI business insights |
| `GET` | `/api/datasets/{dataset_id}/dashboard` | Everything above in one response |

---

## Running it locally

**Prerequisites:** Python 3.11+, Node.js 20.19+ (or 22+), and an OpenAI API key.

**1. Clone**

```bash
git clone https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst.git
cd InsightIQ-AI-Powered-Automated-Data-Analyst
```

**2. Backend**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # then add your key and model
uvicorn app.main:app --reload
```

`backend/.env`:

```env
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=your-model-name
```

The API runs on **http://localhost:8000**.

**3. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**, go to **Upload Dataset**, and upload `sample_data/Sample_dataset.csv`.

> The backend only allows requests from `http://localhost:5173` (CORS), and the frontend calls `http://localhost:8000`. If you change a port, update `backend/app/main.py` and `frontend/src/services/api.ts`.

---

## Limitations and future work

- **Local only for now.** The CORS origin and API URL are set to `localhost`. Deploying it would need environment-based configuration.
- **Files are stored on disk** in `backend/uploads/`. A production version would use object storage and clean up old uploads.
- **The pipeline runs on every dashboard request**, including both AI calls. Caching results per `dataset_id` would make it faster and cheaper.
- **The OpenAI API has a cost.** It depends on the model you set in `OPENAI_MODEL`.
- **AI insights are a starting point, not a final decision.** They should be reviewed in the right business context, which is exactly what the report's own *Limitations* section reminds you.

---

<div align="center">

**InsightIQ**: upload a dataset, get a meeting-ready report.

</div>
