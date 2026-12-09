<div align="center">

<img src="docs/assets/hero.jpg" alt="InsightIQ: AI-powered automated data analyst that turns CSV and Excel files into dashboards, KPIs and meeting-ready insights" width="100%"/>

<a href="#-quick-start">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&duration=2800&pause=900&color=38BDF8&center=true&vCenter=true&width=760&lines=Upload+a+CSV+%E2%86%92+get+a+full+analytics+dashboard;Automatic+profiling%2C+KPIs+and+up+to+15+charts;Python+calculates.+AI+explains.;Meeting-ready+insights+in+plain+English;FastAPI+%C2%B7+pandas+%C2%B7+React+19+%C2%B7+Recharts+%C2%B7+OpenAI" alt="Typing SVG" />
</a>

<br/>

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white)
![OpenAI](https://img.shields.io/badge/OpenAI-Structured_Outputs-412991?style=for-the-badge&logo=openai&logoColor=white)
<br/>
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge)

<br/>

**[✨ Features](#-features)** &nbsp;·&nbsp;
**[🔄 How It Works](#-how-it-works)** &nbsp;·&nbsp;
**[🛡 Trustworthy AI](#-trustworthy-ai-by-design)** &nbsp;·&nbsp;
**[📡 API](#-api-reference)** &nbsp;·&nbsp;
**[🚀 Quick Start](#-quick-start)** &nbsp;·&nbsp;
**[🧠 Engineering](#-engineering-highlights)**

</div>

---

## 💡 The Problem & The Solution

<table>
<tr>
<td width="50%" valign="top">

### 😩 The problem
Every team has spreadsheets, but turning one into a **useful report** takes an analyst hours: cleaning, calculating KPIs, building charts, and writing a summary for the next meeting.

Asking a chatbot to "analyse this file" is risky: LLMs are **bad at arithmetic** and will **make up numbers**.

</td>
<td width="50%" valign="top">

### ✅ The solution
**InsightIQ** is an automated data analyst:

- 🧪 **Profiles** your data and flags quality problems
- 📐 **Calculates** KPIs and statistics with pandas
- 📊 **Builds** a dashboard of up to 15 charts automatically
- 🧠 **Explains** the results in plain English for meetings

The AI never calculates. It only explains numbers that Python has already computed.

</td>
</tr>
</table>

---

## 📊 At a Glance

<div align="center">

| 🔗 **10** | 🧩 **8** | 📈 **9** | 🎯 **15** | ⚡ **~7.4k** |
|:---:|:---:|:---:|:---:|:---:|
| API endpoints | backend services | chart types | charts per dashboard (max) | lines of Python + TypeScript |

</div>

---

## ✨ Features

<table>
<tr>
<td width="33%" valign="top">

### 📤 Smart Upload
- **CSV, XLSX and XLS** files up to **50 MB**
- Encoding fallback (`utf-8-sig` → `latin1`)
- Rejects empty files, empty tables and **duplicate column names**
- Instant preview of the first 10 rows

</td>
<td width="33%" valign="top">

### 🧪 Data Profiling
- Missing values and **duplicate rows**
- **IQR outlier detection** per numeric column
- Mean, median, std, quartiles, min/max
- Top values for categorical columns

</td>
<td width="33%" valign="top">

### 🧠 AI Dataset Understanding
- Business meaning of **every column**
- Role: measure, dimension, date, identifier, categorical
- Recommended **KPIs, charts, filters and questions**
- AI output **validated** against real columns

</td>
</tr>
<tr>
<td width="33%" valign="top">

### 📐 KPI Engine
- Detects revenue, price, cost and quantity columns by **name aliases**
- Revenue, units, average price, **gross profit and margin**
- Every KPI shows its **formula**
- Missing KPIs are explained, **not guessed**

</td>
<td width="33%" valign="top">

### 📊 Dynamic Dashboard
- Up to **15 auto-selected charts**: bar, horizontal bar, line, area, pie, donut, scatter, bubble and heatmap
- **Balanced selection** across chart categories
- Auto-generated **multi-select, date-range and numeric filters**

</td>
<td width="33%" valign="top">

### 🗂️ Meeting Insights
- **Executive summary** in plain English
- Key findings, **strengths, risks** and recommendations, all with priority
- **Talking points** and data limitations
- **Export Full Report** (print-ready)

</td>
</tr>
</table>

<!--
## 🎬 Demo
Add a GIF or screenshots here, for example:
<div align="center"><img src="docs/assets/demo.gif" width="90%"/></div>
-->

---

## 🔄 How It Works

<div align="center">
<img src="docs/assets/how-it-works.jpg" alt="How InsightIQ works: Upload, Profile and Understand, Compute, Visualize and Explain" width="100%"/>
</div>

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph FE["🖥️ Frontend · React 19 + TS + Tailwind"]
        OV["🏠 Project Overview"]
        UP["📤 Upload"]
        DB["📊 Analytics Dashboard"]
        MI["🗂️ Meeting Insights"]
    end

    subgraph API["⚡ FastAPI · /api/datasets"]
        R1["POST /upload"]
        R2["GET /{id}/dashboard"]
        R3["GET /{id}/insights"]
    end

    subgraph SV["🧩 Services"]
        DS["Dataset"]
        PR["Profiling"]
        UN["Understanding 🧠"]
        AN["Analytics"]
        KP["KPI Engine"]
        IN["Insights 🧠"]
        CH["Chart Engine"]
    end

    FS[("📁 uploads/")]
    OAI[["☁️ OpenAI"]]

    UP --> R1 --> DS --> FS
    DB --> R2
    MI --> R3
    R2 --> PR & UN & AN & KP & IN & CH
    R3 --> IN
    PR & AN & KP & CH --> FS
    UN & IN --> OAI

    classDef fe fill:#0c4a6e,stroke:#38bdf8,color:#e0f2fe
    classDef api fill:#134e4a,stroke:#2dd4bf,color:#ccfbf1
    classDef py fill:#1e3a8a,stroke:#60a5fa,color:#dbeafe
    classDef ai fill:#4c1d95,stroke:#a78bfa,color:#ede9fe
    classDef st fill:#78350f,stroke:#fbbf24,color:#fef3c7
    class OV,UP,DB,MI fe
    class R1,R2,R3 api
    class DS,PR,AN,KP,CH py
    class UN,IN ai
    class FS,OAI st
```

<details>
<summary><b>🧭 Click to see what happens when the dashboard loads</b></summary>
<br/>

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant API as /dashboard
    participant P as Profiling
    participant AI as OpenAI
    participant A as Analytics
    participant K as KPI Engine
    participant C as Chart Engine

    U->>API: GET /api/datasets/{id}/dashboard
    API->>P: Profile columns, missing values, outliers
    API->>AI: Understand columns (structured output)
    AI-->>API: Roles, KPIs, chart ideas
    API->>API: Validate every column name
    API->>A: Stats, correlations, group-bys, monthly trends
    API->>K: KPIs with formulas
    API->>AI: Explain the computed evidence
    AI-->>API: Findings, risks, actions (JSON)
    API->>C: Pick up to 15 charts + filters
    API-->>U: One complete dashboard response
```
</details>

---

## 🛡 Trustworthy AI by Design

> [!IMPORTANT]
> **The LLM never does maths.** pandas computes every number first. The AI receives only those results and is instructed to explain them, not to change or invent them.

```mermaid
flowchart LR
    D[("📄 Your dataset")] --> PY["🐍 pandas<br/>KPIs · stats · trends"]
    PY --> EV["📦 Computed evidence<br/>(JSON)"]
    EV --> AI["🧠 LLM<br/>explains in plain English"]
    AI --> V{"✅ Valid JSON?<br/>Real columns only?"}
    V -- Yes --> OUT["🗂️ Meeting insights"]
    V -- No --> ERR["⛔ Rejected with a clear error"]

    classDef py fill:#1e3a8a,stroke:#60a5fa,color:#dbeafe
    classDef ai fill:#4c1d95,stroke:#a78bfa,color:#ede9fe
    classDef ok fill:#14532d,stroke:#4ade80,color:#dcfce7
    classDef bad fill:#7f1d1d,stroke:#f87171,color:#fee2e2
    class PY,EV py
    class AI ai
    class OUT ok
    class ERR bad
```

| # | Safeguard | How it works |
|:-:|---|---|
| 1 | 🐍 **Computed evidence only** | The insights prompt contains only pandas results: KPIs, statistics, correlations, group-bys and time series |
| 2 | 🧱 **Structured outputs** | Dataset understanding is parsed straight into a **Pydantic schema**, so malformed output fails loudly |
| 3 | 🏷️ **Column validation** | Any column name the AI returns that doesn't exist in the dataset raises an error |
| 4 | 📐 **KPI validation** | AI-recommended KPIs are checked to use only real columns |
| 5 | 🧾 **Transparent formulas** | Every KPI comes with its formula, e.g. `SUM(Revenue_EUR)` |
| 6 | 🙅 **No guessing** | If a KPI can't be calculated, the response lists it under `unavailable_kpis` with the reason |
| 7 | ⚖️ **Honest language rules** | The prompt forbids invented figures, treating correlation as causation, and trends without time-series support |

---

## 🧪 Try It: The Sample Dataset Has Hidden Problems

`insightiq_sample_sales.csv` (91 orders, 12 columns) was built with **deliberate data-quality issues**. Upload it and see what InsightIQ finds:

| Planted problem | Where InsightIQ shows it |
|---|---|
| 💸 An order of **6 laptops recorded as €999,999** in revenue | Monthly trend spike + 2 revenue outliers in profiling |
| 🔤 Country typo: **"Germnay"** | Appears as a separate category in Revenue by Country |
| 👯 A **duplicate order** row | `duplicate_rows: 1` in the profile |
| ❓ **3 missing cells** (sales channel, city, quantity) | Missing-value counts per column |

> [!TIP]
> This makes a great live demo: upload the file, then open **Meeting Insights** and see whether the AI flags the €999,999 order as a risk.

---

## 📐 Smart KPI & Chart Engines

<details>
<summary><b>🔎 KPI column detection (works on any naming style)</b></summary>
<br/>

Column names are normalised (`"Unit Price"` → `unit_price`) and matched against aliases:

| KPI input | Recognised column names |
|---|---|
| Revenue | `revenue`, `sales_amount`, `total_sales`, `total_revenue`, `sales_value`, `amount` |
| Unit price | `unit_price`, `selling_price`, `price_per_unit` |
| Unit cost | `unit_cost`, `cost_per_unit`, `purchase_price` |
| Quantity | `quantity`, `units_sold`, `units`, `volume` |

If no business columns are found, it falls back to statistical and data-quality KPIs, so **every dataset gets 5 KPIs**.
</details>

<details>
<summary><b>📊 How charts are chosen</b></summary>
<br/>

| Chart | Chosen when |
|---|---|
| 📈 Area / Line | A date column exists → monthly trend (area for summed measures, line for averaged ones) |
| 📊 Bar / Horizontal bar | A category column vs a measure (horizontal when there are more than 10 categories) |
| 🍩 Donut | 2–4 categories with non-negative values → share of total |
| 🥧 Pie | 5–6 categories with non-negative values → share of total |
| ⚬ Scatter | The strongest correlations (sampled to 500 points) |
| 🫧 Bubble | Three numeric measures, preferring revenue, profit and quantity |
| 🟥 Heatmap | Correlation matrix of numeric columns |
| 📶 Distribution | Histogram-style bar chart of a numeric column (10 bins) |

A **quota system** keeps the dashboard balanced (max 4 time series, 5 category charts, 3 scatter, 2 distribution, 1 bubble, 1 heatmap), up to **15 charts** in total.
</details>

---

## 🛠 Tech Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=python,fastapi,react,ts,vite,tailwind,git&theme=dark" />

</div>

<br/>

| Layer | Technology | Why I chose it |
|---|---|---|
| ⚡ **API** | FastAPI · Pydantic · Uvicorn | Fast, typed, automatic Swagger docs |
| 🐍 **Analytics** | pandas · NumPy | Reliable, exact calculations: the numbers the AI explains |
| 🧠 **AI** | OpenAI (structured outputs + JSON mode) | Column understanding and plain-English business insights |
| 📄 **Files** | openpyxl · xlrd | Excel support alongside CSV |
| 🖥️ **Frontend** | React 19 · TypeScript · Vite | Type-safe, fast development |
| 🎨 **UI** | Tailwind CSS 4 · shadcn/ui · lucide icons | Clean, consistent dashboard design |
| 📈 **Charts** | Recharts | Composable, responsive charts |

---

## 🧠 Engineering Highlights

<details>
<summary><b>🐍 Separation of calculation and explanation</b></summary>
<br/>

Insights are generated from a single "evidence" object built by Python services, never from the raw file:

```python
evidence = {
    "numerical_statistics": analytics["numerical_statistics"],
    "correlations":         analytics["correlations"][:20],
    "dimension_analysis":   dimension_summary,
    "time_series_analysis": time_summary,
    "kpis":                 kpi_results["kpis"],
    "unavailable_kpis":     kpi_results["unavailable_kpis"],
}
```
</details>

<details>
<summary><b>➕ Additive vs non-additive aggregation</b></summary>
<br/>

Summing prices or ratios per month produces nonsense, so the engine picks the aggregation from the column name: `revenue`, `sales`, `quantity` → **sum**; `price`, `rate`, `margin`, `score` → **mean**. When unsure, it uses the safer default (mean).
</details>

<details>
<summary><b>🏷️ Validating AI output against reality</b></summary>
<br/>

```python
for column in result.columns:
    if column.column_name not in available_columns:
        raise RuntimeError(f"AI returned an unknown column: {column.column_name}")
```
</details>

<details>
<summary><b>📅 Robust date detection</b></summary>
<br/>

Columns are treated as dates if they're datetime-typed, have "date"/"time" in the name, or if **≥ 80%** of values parse with `pd.to_datetime(format="mixed")`. That handles messy, mixed-format date columns.
</details>

<details>
<summary><b>📦 Outlier detection with IQR</b></summary>
<br/>

Values below `Q1 − 1.5 × IQR` or above `Q3 + 1.5 × IQR` are counted as outliers. The AI is told to treat them as *possible problems to check*, not automatic errors.
</details>

<details>
<summary><b>🖨️ Print-ready meeting report</b></summary>
<br/>

The Meeting Insights page has a dedicated print layout, so **Export Full Report** produces a clean document (or PDF) ready to share before a meeting.
</details>

---

## 🧩 Challenges & Solutions

| Challenge | Solution |
|---|---|
| LLMs make arithmetic mistakes and invent numbers | All maths in pandas; the AI only interprets computed evidence |
| AI may mention columns that don't exist | Pydantic structured outputs + column validation |
| Every dataset uses different column names | Name normalisation + alias matching for KPIs |
| Wrong aggregation (summing prices) | Additive/non-additive keyword rules |
| Messy dates in mixed formats | `format="mixed"` parsing with an 80% validity threshold |
| Too many or repetitive charts | Category quotas and a 15-chart balanced selection |
| Non-technical audience | Prompt rules for short, plain-English sentences |

---

## 📡 API Reference

> [!NOTE]
> Interactive Swagger docs are served at **`http://localhost:8000/docs`**.

| Method | Endpoint | Description |
|:---:|---|---|
| ![POST](https://img.shields.io/badge/POST-3b82f6?style=flat-square) | `/api/datasets/upload` | Upload a CSV/Excel file → `dataset_id` + preview |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/profile` | Data-quality profile of every column |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/understanding` | 🧠 AI column roles, KPIs and questions |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/analytics` | Stats, correlations, group-bys, monthly trends |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/kpis` | Up to 5 KPIs with formulas |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/insights` | 🧠 Plain-English business insights |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/charts` | Chart configs and filters |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/api/datasets/{id}/dashboard` | ⭐ Everything above in one response |
| ![GET](https://img.shields.io/badge/GET-22c55e?style=flat-square) | `/health` | Health check |

<details>
<summary><b>📤 Example: upload a dataset</b></summary>

```bash
curl -X POST http://localhost:8000/api/datasets/upload \
  -F "file=@insightiq_sample_sales.csv"
```
```json
{ "success": true, "dataset_id": "3f2c…", "filename": "insightiq_sample_sales.csv", "rows": 91, "columns": 12, "...": "..." }
```
</details>

<details>
<summary><b>📐 Example: KPIs for the sample dataset</b></summary>

```bash
curl http://localhost:8000/api/datasets/$DATASET_ID/kpis
```
```json
{
  "kpis": [
    { "name": "Total Revenue",      "value": 1286183.0, "unit": "EUR", "formula": "SUM(Revenue_EUR)" },
    { "name": "Total Units",        "value": 940.0,     "unit": "units", "formula": "SUM(Quantity)" },
    { "name": "Average Unit Price", "value": 546.39,    "unit": "EUR", "formula": "MEAN(Unit_Price_EUR)" },
    { "name": "Unique Product",     "value": 7.0,       "unit": "categories", "formula": "COUNT(DISTINCT Product)" },
    { "name": "Unique Category",    "value": 3.0,       "unit": "categories", "formula": "COUNT(DISTINCT Category)" }
  ]
}
```
<sub>These are the real values for the sample file. Total revenue includes the planted €999,999 order.</sub>
</details>

---

## 🚀 Quick Start

**Prerequisites:** Python 3.11+ · Node.js 20+ · an OpenAI API key

```bash
git clone https://github.com/<your-username>/insightiq.git
cd insightiq
```

<table>
<tr>
<td width="50%" valign="top">

**⚡ Backend** (terminal 1)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # add your key
uvicorn app.main:app --reload --port 8000
```

</td>
<td width="50%" valign="top">

**🖥️ Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173** and upload `insightiq_sample_sales.csv` 🎉

</td>
</tr>
</table>

> [!NOTE]
> Start the backend **from inside the `backend` folder**, because uploads are saved to `backend/uploads/`. On Windows, activate the virtual environment with `.venv\Scripts\activate`.

### ⚙️ Configuration: `backend/.env`

| Variable | Required | Description |
|---|:---:|---|
| `OPENAI_API_KEY` | ✅ | Your OpenAI API key |
| `OPENAI_MODEL` | ✅ | Model used for understanding and insights, e.g. `gpt-6-luna` |

> [!CAUTION]
> Never commit `.env`. It's already listed in `.gitignore`.

---

## 📁 Project Structure

<details>
<summary><b>Click to expand</b></summary>

```
insightiq/
├── backend/
│   ├── app/
│   │   ├── main.py                    # App, CORS, router registration
│   │   ├── api/                       # One router per feature
│   │   │   ├── upload.py  profiling.py  understanding.py  analytics.py
│   │   │   └── kpis.py    insights.py   charts.py         dashboard.py
│   │   ├── services/
│   │   │   ├── dataset_service.py       # Validation + storage
│   │   │   ├── profiling_service.py     # Quality profile, IQR outliers
│   │   │   ├── understanding_service.py # 🧠 AI column understanding
│   │   │   ├── analytics_service.py     # Stats, correlations, trends
│   │   │   ├── kpi_service.py           # Alias-based KPI engine
│   │   │   ├── insights_service.py      # 🧠 Plain-English insights
│   │   │   ├── chart_service.py         # Chart + filter engine
│   │   │   └── dashboard_service.py     # Orchestrates everything
│   │   └── schemas/                   # Pydantic models
│   ├── uploads/                       # Uploaded datasets (git-ignored)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── pages/                     # Overview · Upload · Dashboard · Meeting Insights
│       ├── components/
│       │   ├── dashboard/             # KPICards · DynamicCharts
│       │   ├── layout/                # Sidebar · Topbar · Layout
│       │   └── ui/                    # shadcn/ui components
│       ├── services/                  # Axios API clients
│       └── types/
├── docs/
│   ├── assets/                        # README images
│   └── design/                        # HTML sources for the images
└── insightiq_sample_sales.csv         # Demo dataset with planted issues
```
</details>

---

## 🗺 Roadmap

- [x] CSV/Excel upload with validation
- [x] Data profiling with outlier detection
- [x] AI dataset understanding with validated structured output
- [x] Alias-based KPI engine with formulas
- [x] Automatic dashboard with up to 15 balanced charts and filters
- [x] Plain-English meeting insights with print export
- [ ] ⚡ Cache results per dataset (the dashboard currently recomputes every stage on each request)
- [ ] 💬 "Ask your data" chat with pandas-backed answers
- [ ] 🗄️ Database storage and dataset history
- [ ] 🔐 User accounts and authentication
- [ ] 🧪 Automated tests for the KPI and chart engines
- [ ] 🐳 Docker Compose and cloud deployment

---

## 🎓 What I Learned

- **LLMs are analysts, not calculators.** Splitting "compute" (pandas) from "explain" (AI) made the output trustworthy.
- **Validate everything the AI returns.** Structured outputs plus checks against real column names catch hallucinations early.
- **Real-world data is messy.** Encodings, mixed date formats, typos and outliers all need handling before any analysis.
- **Good defaults matter.** Rules for aggregation and chart choice make a dashboard useful without any configuration.

---

<div align="center">

### 👋 Let's connect

<!-- Replace the links below with your own -->
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/<your-profile>)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/<your-username>)
[![Email](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:<your-email>)

⭐ **If you found this project interesting, please give it a star!** ⭐

<img src="docs/assets/footer.svg" width="100%"/>

</div>
