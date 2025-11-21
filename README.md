# AI Chart Bot — Complete (Zero-fail version)

This project is a complete, ready-to-run **AI Chart Bot** with:
- CSV paste/upload (PapaParse)
- Chart rendering (Chart.js + react-chartjs-2)
- Tailwind CSS (v3) UI — no PostCSS errors
- An AI endpoint (`/api/ai-chart`) that **first** uses HuggingFace if you provide `HF_API_KEY` in environment,
  and **falls back** to a local heuristic generator if no API key is set. This means the app works **offline/no-key** with AI-like behavior.

## Features
- Paste CSV or upload CSV
- Optional user prompt for chart type or instructions
- "AI" generation that produces a valid Chart.js config (JSON)
- Download chart as PNG
- Clean, responsive UI with Tailwind v3

## Run locally
1. Node.js 18+ recommended.
2. Unzip and open terminal in the project folder.
3. Install:
   ```bash
   npm install
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```
5. Visit `http://localhost:3000`

## Optional: enable HuggingFace inference
If you want the app to call a real model instead of the local heuristic, set environment variable:
```bash
# in Linux / macOS
export HF_API_KEY="your_hf_inference_api_key"
# or in Windows PowerShell
$env:HF_API_KEY="your_hf_inference_api_key"
```
Then restart the dev server. The server will attempt to use the HF Inference API.

_NOTE: You do not need an API key for the app to work because it will fall back to the local generator._

## Files of interest
- `pages/index.js` — main UI
- `pages/api/ai-chart.js` — AI endpoint with HF optional + local fallback
- `components/ChartRenderer.jsx` — Chart rendering + download button
- `components/UploadArea.jsx` — CSV upload/paste

If you want more advanced AI behavior, WebLLM in-browser examples, or additional chart types, tell me which upgrade you prefer and I will produce another ZIP.

📊 AI Chart Bot – Natural Language → Smart Charts

Turn any CSV dataset into interactive charts using natural language prompts.
The AI Chart Bot automatically understands your data, detects the right chart type, and renders beautiful visualizations using ECharts, Next.js, and smart column detection logic — all without external APIs.

🚀 What This App Does

✔ Upload any CSV file
✔ Type a prompt like: “Show sales by region in a pie chart”
✔ The system reads your data
✔ Understands your intent
✔ Detects correct columns
✔ Builds correct chart config
✔ Renders professional charts instantly

⭐ Key Features
🧠 1. Smart AI-Like Prompt Understanding

Automatically detects:

Categorical columns (Region, Category, Gender…)

Numeric columns (SalesAmount, Quantity, Profit…)

Date/time columns (OrderDate…)

Comparison values (e.g., “North vs South”)

Chart type from keywords (bar, pie, scatter…)

Distribution requests (share, percent, breakdown)

Trend requests (over time, monthly, daily)

No manual configuration needed.

🎨 2. Beautiful Interactive Charts

Generated using ECharts with:

Responsive layout

Clean animations

Hover tooltips

Smart legend placement

Scroll for wide bar charts

Gradient area charts

Automatic color handling

📈 3. Chart Types Supported
Type	Supported
Bar Chart	✔
Horizontal Bar	✔
Line Chart	✔
Area Chart (gradient)	✔
Pie Chart	✔
Donut Chart	✔
Scatter Chart	✔
A vs B Comparison Chart	✔
Auto fallback chart	✔
🗂 4. CSV Upload + Data Preview

Upload any CSV

View full data table

No row limit

Auto-clean rows

Auto-detect types

💾 5. Export Charts

Export your chart in:

PNG (High Quality)

PDF (jsPDF)

Exactly matches the on-screen chart.

🎛 6. Clean, Modern UI

Left panel: Upload CSV + Prompt

Right panel: Chart preview + Data preview

Slide-in/out chart panel

File upload progress bar

Green tick after upload

Scrollable bars only (not whole chart)

Responsive on all screens

🛠 Tech Stack

Next.js 14

React

Tailwind CSS

ECharts

jsPDF (dynamic import)

Node.js API route (no external services)

📦 Installation
npm install
npm run dev


App runs on:

👉 http://localhost:3000

├─ components/
│  ├─ EChartRenderer.jsx
│
├─ lib/chart/
│  ├─ normalize.js
│  ├─ detection.js
│  ├─ aggregation.js
│  ├─ chartBuilders.js
│  ├─ index.js
│
├─ pages/
│  ├─ api/
│  │  ├─ ai-chart-echarts.js
│  ├─ index.js
│
└─ README.md
