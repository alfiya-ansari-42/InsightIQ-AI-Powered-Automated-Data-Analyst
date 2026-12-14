<div align="center">

# InsightIQ – AI-Powered Automated Data Analyst

**Turn raw datasets into interactive dashboards, business insights, and meeting-ready reports.**

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![OpenAI](https://img.shields.io/badge/AI-OpenAI-412991?logo=openai&logoColor=white)](https://openai.com/)
[![Pandas](https://img.shields.io/badge/Data-pandas-150458?logo=pandas&logoColor=white)](https://pandas.pydata.org/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

[Explore the repository](https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst) · [Report an issue](https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst/issues)

</div>

---

## Overview

Teams often have valuable data but limited time to turn it into useful business information. Preparing a meaningful analysis can involve cleaning spreadsheets, calculating metrics, choosing visualisations, interpreting results, and preparing a report for stakeholders.

**InsightIQ brings these steps together in one application.** Upload a CSV or Excel dataset and InsightIQ profiles the data, identifies its structure, calculates relevant metrics, creates an interactive dashboard, and generates AI-assisted business insights. It also prepares meeting talking points and lets users export the report as a PDF.

The project is designed to make data analysis more accessible to users who may not have a dedicated analytics team.

## Key features

- **Flexible dataset upload:** Upload CSV, XLSX, and XLS files.
- **Automated data profiling:** Review dataset dimensions, column types, missing values, duplicates, and potential outliers.
- **AI-powered dataset understanding:** Identify the likely business meaning and analytical role of dataset columns.
- **Automatic KPI generation:** Calculate relevant headline metrics based on the available data.
- **Interactive dashboards:** Explore automatically selected charts across four dashboard sheets.
- **Dynamic filters:** Filter dashboard visualisations by available dates and categories.
- **AI-generated business insights:** Review findings, positive highlights, risks, and recommendations.
- **Meeting preparation:** Get an executive summary and evidence-based talking points.
- **Data limitations:** Understand gaps and caveats that may affect interpretation.
- **PDF report export:** Print or save the complete meeting report as a PDF.

## How InsightIQ works

InsightIQ consists of a **FastAPI backend** and a **React frontend**. The backend handles file processing, data profiling, analytics, KPI calculation, chart recommendations, and AI-assisted interpretation. The frontend presents the results through an interactive dashboard and a structured meeting report.

```mermaid
flowchart TD
    A[Upload CSV or Excel file] --> B[File validation and processing]
    B --> C[Automated data profiling]
    C --> D[AI-powered dataset understanding]
    C --> E[Statistical analysis and trends]
    E --> F[KPI calculation]
    D --> G[Charts and filters]
    E --> G
    E --> H[AI-assisted business insights]
    F --> H
    F --> I[Dashboard and report]
    G --> I
    H --> I
    I --> J[Interactive React application]
```

### A clear separation between calculations and interpretation

InsightIQ follows an important design principle: **Python calculates the metrics, while AI helps explain the results.** Quantitative metrics and statistical summaries are calculated by the Python analytics pipeline. The language model receives prepared evidence to help produce understandable explanations, findings, and recommendations. This separation makes the numerical basis of the report easier to review, although AI-generated interpretations should still be checked in their business context.

---

## Application walkthrough

The following walkthrough uses the included [`Sample_dataset.csv`](sample_data/Sample_dataset.csv), which contains 50 sales orders. The screenshots show the application from dataset upload through report export.

### 1. Project overview

The landing page introduces InsightIQ and guides users through the main workflow: upload a dataset, explore the dashboard, generate insights, and prepare for a meeting.

![Project Overview](docs/screenshots/01-project-overview.png)

### 2. Upload a dataset

Users can upload a dataset through the drag-and-drop interface or file selector. InsightIQ supports CSV, XLSX, and XLS files.

![Upload Dataset](docs/screenshots/02-upload-dataset.png)

### 3. Dataset analysis

After upload, InsightIQ begins processing the dataset. The application profiles the data, identifies column roles, performs statistical analysis, calculates available KPIs, and prepares charts and business insights.

![Analyzing your dataset](docs/screenshots/03-analyzing-dataset.png)

### 4. Dashboard overview and KPIs

The main dashboard presents important Key Performance Indicators (KPIs) alongside automatically generated visualisations. Users can quickly understand the overall picture before exploring individual areas in more detail.

![Dashboard – overview](docs/screenshots/04-dashboard-overview.png)

The dashboard is organised into four sheets:

| Dashboard sheet | Purpose |
| --- | --- |
| **Overview** | Presents the main metrics and a high-level view of the dataset. |
| **Trends** | Shows how relevant measures change over time. |
| **Categories** | Compares measures across groups and categories. |
| **Deep Analysis** | Explores distributions, relationships, and correlations between numerical fields. |

### 5. Trends and interactive filters

The Trends sheet helps users explore changes over time. Interactive filters allow users to narrow the displayed information by relevant dates and categorical values. The charts update to reflect the selected filters.

![Dashboard – trends with filters](docs/screenshots/05-dashboard-trends-filters.png)

### 6. Category comparisons

The Categories sheet compares business measures across groups, such as sales by customer or profit by category. It helps users identify differences and patterns between segments.

![Dashboard – categories](docs/screenshots/06-dashboard-categories.png)

### 7. Deep analysis

The Deep Analysis sheet provides a closer look at numerical distributions and relationships. Scatter plots, histograms, and correlation visualisations help users explore patterns that may not be immediately visible in summary metrics.

![Dashboard – deep analysis](docs/screenshots/07-dashboard-deep-analysis.png)

### 8. Generate meeting insights

In addition to the dashboard, InsightIQ creates a structured business report. The AI-assisted analysis uses calculated dataset evidence to explain what the results may mean for the business.

![Preparing the meeting report](docs/screenshots/08-meeting-report-loading.png)

![Preparing the meeting report – detail](docs/screenshots/09-meeting-report-loading-detail.png)

The meeting report is organised into six sections: **Overview, Key Findings, Assessment, Actions, Meeting Preparation, and Limitations.**

### 9. Executive summary

The report begins with a concise overview of the analysed dataset and the main highlights, findings, risks, and recommended actions.

![Meeting Insights – overview](docs/screenshots/10-meeting-insights-overview.png)

### 10. Key findings

Key findings highlight notable patterns and observations from the analysis. Each finding includes supporting evidence and its potential business impact.

![Key findings](docs/screenshots/11-key-findings.png)

### 11. Business assessment

The business assessment presents positive highlights alongside potential risks and concerns. This balanced view helps users consider both strengths and areas that may need attention.

![Business assessment](docs/screenshots/12-business-assessment.png)

### 12. Recommended actions

InsightIQ turns selected findings into practical next steps. Recommendations describe what could be done, why it may matter, and the expected benefit.

![Recommended actions](docs/screenshots/13-recommended-actions.png)

### 13. Meeting preparation

The meeting preparation section provides talking points that users can use when presenting or discussing the analysis. Points are accompanied by supporting evidence to help users explain the basis of the discussion.

![Meeting preparation](docs/screenshots/14-meeting-prep.png)

### 14. Data limitations

The limitations section highlights factors that may affect interpretation, such as sample size, missing context, incomplete information, or the difference between correlation and causation. It encourages users to review the results carefully rather than treating automated insights as definitive conclusions.

![Data limitations](docs/screenshots/15-data-limitations.png)

### 15. Export the report

Users can export the complete meeting report using the **Export Full Report** option. The report can be printed or saved as a PDF through the browser's print dialog.

**Sample report:** [View the InsightIQ sample report](docs/report/InsightIQ_Sample_Report.pdf)

---

## Project structure and file guide

The repository is organised into separate backend, frontend, documentation, and sample-data folders. The descriptions below explain the purpose of the main files and folders.

```text
insightiq/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   │   ├── upload.py
│   │   │   ├── profiling.py
│   │   │   ├── understanding.py
│   │   │   ├── analytics.py
│   │   │   ├── kpis.py
│   │   │   ├── charts.py
│   │   │   ├── insights.py
│   │   │   └── dashboard.py
│   │   ├── services/
│   │   │   ├── dataset_service.py
│   │   │   ├── profiling_service.py
│   │   │   ├── understanding_service.py
│   │   │   ├── analytics_service.py
│   │   │   ├── kpi_service.py
│   │   │   ├── chart_service.py
│   │   │   ├── insights_service.py
│   │   │   └── dashboard_service.py
│   │   └── schemas/
│   ├── uploads/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── pages/
│       ├── components/
│       │   ├── dashboard/
│       │   ├── layout/
│       │   └── ui/
│       ├── services/
│       └── types/
│
├── docs/
│   ├── screenshots/
│   └── report/
│       └── InsightIQ_Sample_Report.pdf
│
├── sample_data/
│   ├── Sample_dataset.csv
│   └── insightiq_sample_sales.csv
│
└── README.md
```

### Backend files

| File or folder | Responsibility |
| --- | --- |
| `main.py` | Creates the FastAPI application, configures CORS, and registers the API routes. |
| `api/upload.py` | Receives dataset uploads. |
| `api/profiling.py` | Provides dataset profiling information. |
| `api/understanding.py` | Provides AI-generated understanding of the dataset and its columns. |
| `api/analytics.py` | Provides statistical analysis and trend information. |
| `api/kpis.py` | Provides calculated key performance indicators. |
| `api/charts.py` | Provides chart recommendations and filter information. |
| `api/insights.py` | Provides AI-assisted business insights. |
| `api/dashboard.py` | Provides the combined dashboard response. |
| `services/dataset_service.py` | Validates, reads, and stores uploaded datasets. |
| `services/profiling_service.py` | Profiles datasets and their individual columns. |
| `services/understanding_service.py` | Uses AI to interpret column meanings and analytical roles. |
| `services/analytics_service.py` | Calculates statistics, category summaries, correlations, and trends. |
| `services/kpi_service.py` | Identifies and calculates relevant business KPIs. |
| `services/chart_service.py` | Recommends visualisations and prepares dashboard filters. |
| `services/insights_service.py` | Prepares evidence and generates business-oriented insights. |
| `services/dashboard_service.py` | Coordinates the analysis stages and assembles the dashboard result. |
| `schemas/` | Contains the data models used to structure and validate application information. |
| `uploads/` | Stores uploaded datasets locally; this folder is excluded from version control. |
| `requirements.txt` | Lists the Python packages required by the backend. |
| `.env.example` | Provides an example of the environment variables needed to configure the backend. |

### Frontend files and folders

| File or folder | Responsibility |
| --- | --- |
| `App.tsx` | Acts as the main application component and manages page-level navigation and dataset state. |
| `pages/` | Contains the main application pages: project overview, dataset upload, analytics dashboard, and meeting insights. |
| `components/dashboard/` | Contains dashboard components, including KPI cards, charts, dashboard sheets, and filters. |
| `components/layout/` | Contains the shared application layout, including the sidebar, top bar, and dashboard layout. |
| `components/ui/` | Contains reusable user-interface components. |
| `services/` | Contains the frontend API client and functions used to communicate with the backend. |
| `types/` | Contains TypeScript types used for API responses and frontend data. |

### Documentation and sample data

| File or folder | Responsibility |
| --- | --- |
| `docs/screenshots/` | Contains the application screenshots used throughout this README. |
| `docs/report/InsightIQ_Sample_Report.pdf` | Contains an example of the PDF report generated by InsightIQ. |
| `sample_data/Sample_dataset.csv` | The 50-row sales dataset used in the README walkthrough. |
| `sample_data/insightiq_sample_sales.csv` | An additional sample sales dataset for trying the application. |

---

## Technology stack

| Layer | Technologies | Purpose |
| --- | --- | --- |
| Backend | Python, FastAPI, Uvicorn | API and server-side application logic |
| Data analysis | pandas, NumPy | Data processing, statistics, and calculations |
| AI integration | OpenAI Python SDK, Pydantic | Dataset understanding and business insight generation |
| Frontend | React 19, TypeScript, Vite | Interactive web application |
| UI | Tailwind CSS 4, shadcn/ui, Lucide icons | Styling and reusable interface components |
| Visualisation | Recharts | Interactive charts and dashboard visualisations |
| HTTP communication | Axios | Frontend-to-backend API requests |
| Excel support | openpyxl, xlrd | Reading supported Excel file formats |

---

## API reference

When the backend is running, interactive API documentation is available at:

**http://localhost:8000/docs**

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Welcome and application status |
| `GET` | `/health` | Health check |
| `POST` | `/api/datasets/upload` | Upload a dataset and receive its dataset ID |
| `GET` | `/api/datasets/{dataset_id}/profile` | Retrieve dataset and column profile |
| `GET` | `/api/datasets/{dataset_id}/understanding` | Retrieve AI dataset understanding |
| `GET` | `/api/datasets/{dataset_id}/analytics` | Retrieve statistical analysis |
| `GET` | `/api/datasets/{dataset_id}/kpis` | Retrieve calculated KPIs |
| `GET` | `/api/datasets/{dataset_id}/charts` | Retrieve chart recommendations and filters |
| `GET` | `/api/datasets/{dataset_id}/insights` | Retrieve AI-assisted business insights |
| `GET` | `/api/datasets/{dataset_id}/dashboard` | Retrieve the combined dashboard information |

---

## Run locally

### Prerequisites

- Python 3.11 or later
- Node.js 20.19+ (or 22+)
- npm
- An OpenAI API key

### 1. Clone the repository

```bash
git clone https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst.git
cd InsightIQ-AI-Powered-Automated-Data-Analyst
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```

Add your OpenAI credentials and preferred model to `backend/.env`:

```env
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_MODEL=your-model-name
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

The backend will be available at **http://localhost:8000**.

### 3. Set up the frontend

Open a second terminal from the project root and run:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser, select **Upload Dataset**, and try the included `sample_data/Sample_dataset.csv` file.

> **Note:** The default backend CORS configuration allows the frontend at `http://localhost:5173`, and the frontend communicates with the backend at `http://localhost:8000`. If you change these ports, update the corresponding configuration.

---

## Design principles

- **Evidence-based reporting:** Python calculates the quantitative results; AI helps explain the prepared evidence in business-friendly language.
- **Dataset flexibility:** The analysis is designed to adapt to the columns and structure of the uploaded tabular dataset rather than relying on one fixed sales template.
- **Interactive exploration:** Users can move between dashboard sheets and apply filters to investigate the data.
- **Business-focused output:** The application connects analytical findings with potential risks, recommended actions, and meeting talking points.
- **Transparent limitations:** The report includes caveats to encourage responsible interpretation of the results.

## Data handling and privacy

InsightIQ stores uploaded datasets locally in `backend/uploads/`. The current implementation sends dataset profiles and calculated summaries to the OpenAI API for AI-assisted dataset understanding and insight generation, rather than intentionally sending the complete raw dataset rows as part of those prompts.

Do not upload confidential, personal, or sensitive information unless you have the appropriate permission and have reviewed the data-handling requirements of your environment and the services you use. The current project is a local development application, not a production-hardened data platform.

## Limitations and future improvements

- **Local development setup:** The current frontend and backend configuration uses localhost addresses. Deployment would require environment-based configuration.
- **Local file storage:** Uploaded files are stored on disk. A production deployment would need a secure storage strategy and file-retention controls.
- **Repeated analysis:** Dashboard requests can run the analysis pipeline again. Caching results could improve response time and reduce repeated AI API usage.
- **API costs:** AI-assisted features require an OpenAI API key and usage may incur API costs depending on the selected model and request volume.
- **Human review:** AI-generated insights are intended to support analysis, not replace business judgement. Users should verify findings and recommendations against the relevant context.

Potential future improvements include deployment support, analysis caching, stronger automated test coverage, and additional dataset types and analytical capabilities.

---

## Author

**Alfiya Ansari**  
AI & Data Science Project Developer

- GitHub: [@alfiya-ansari-42](https://github.com/alfiya-ansari-42)
- Project repository: [InsightIQ – AI-Powered Automated Data Analyst](https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst)

---

<div align="center">

### If you find InsightIQ useful, please consider giving the repository a ⭐

Your support helps the project reach more developers and encourages further improvements.

[![Star this repository](https://img.shields.io/github/stars/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst?style=social)](https://github.com/alfiya-ansari-42/InsightIQ-AI-Powered-Automated-Data-Analyst)

**InsightIQ — From data to decisions.**

</div>
