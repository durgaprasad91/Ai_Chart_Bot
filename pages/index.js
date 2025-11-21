// pages/index.js
"use client";

import { useRef, useState } from "react";
import UploadArea from "../components/UploadArea";
import EChartRenderer from "../components/EChartRenderer";
import DataTable from "../components/DataTable";

export default function Home() {
  const [jsonData, setJsonData] = useState(null);
  const [chartConfig, setChartConfig] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [rowLimit, setRowLimit] = useState("20");
  const [showChartPanel, setShowChartPanel] = useState(false);
  const [activeTab, setActiveTab] = useState("chart");

  const uploadRef = useRef(null);
  const chartRef = useRef(null);

  /** Update data after upload */
  const onUploadData = (data) => {
    setJsonData(data);
  };

  /** Generate chart using API */
  const generateChart = async () => {
    if (!jsonData?.length) {
      alert("Upload CSV first.");
      return;
    }

    setLoading(true);

    try {
      const payload =
        rowLimit === "all" ? jsonData : jsonData.slice(0, Number(rowLimit));

      const response = await fetch("/api/ai-chart-echarts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: payload, prompt }),
      });

      const body = await response.json();

      if (!response.ok) {
        alert(body?.error || "Chart generation failed.");
        setChartConfig(null);
        return;
      }

      setChartConfig(body.config);
      setActiveTab("chart");
      setShowChartPanel(true);
    } catch (error) {
      console.error(error);
      alert("Chart generation failed.");
    } finally {
      setLoading(false);
    }
  };

  /** Reset entire page */
  const resetAll = () => {
    setPrompt("");
    setJsonData(null);
    setChartConfig(null);
    setRowLimit("20");
    setShowChartPanel(false);
    setActiveTab("chart");

    // Reset child component
    uploadRef.current?.reset();
  };

  return (
    <div className="min-h-screen p-6 bg-gray-50 flex justify-center">
      {/* Left control panel */}
      <div
        className={`transition-all duration-300 ${
          showChartPanel ? "mr-[68%]" : ""
        }`}
      >
        <div className="w-[360px] p-6 rounded-2xl shadow-xl bg-white/30 backdrop-blur-xl border border-white/40 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-2xl pointer-events-none" />

          <div className="relative z-10">
            <UploadArea ref={uploadRef} onData={onUploadData} />

            {/* Row limit selector */}
            <label className="block text-sm font-semibold text-gray-800 mt-4">
              Rows to Display
            </label>
            <select
              value={rowLimit}
              onChange={(e) => setRowLimit(e.target.value)}
              className="w-full mt-2 p-3 rounded-xl bg-white/80 border border-gray-300 text-gray-800"
            >
              <option value="20">Show first 20 rows</option>
              <option value="50">Show first 50 rows</option>
              <option value="100">Show first 100 rows</option>
              <option value="all">Show ALL rows</option>
            </select>

            {/* Prompt textarea */}
            <label className="block text-sm font-semibold text-gray-800 mt-4">
              Describe chart
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="e.g. Show monthly sales as a line chart"
              className="w-full mt-2 p-3 rounded-xl bg-white/80 border border-gray-300 text-gray-800"
            />

            {/* Action buttons */}
            <div className="flex gap-3 mt-5">
              <button
                onClick={generateChart}
                className="flex-1 py-2 rounded-xl bg-blue-600 text-white font-semibold"
              >
                {loading ? "Generating..." : "Generate"}
              </button>
              <button
                onClick={resetAll}
                className="flex-1 py-2 rounded-xl bg-gray-200 text-gray-800 font-semibold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right sliding panel */}
      <div
        className={`fixed top-0 right-0 h-full w-[70%] bg-white shadow-xl border-l transform transition-transform duration-300 ${
          showChartPanel ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <button
          onClick={() => setShowChartPanel(!showChartPanel)}
          className="absolute left-[-35px] top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white w-10 h-14 rounded-l-xl shadow-lg"
        >
          {showChartPanel ? ">" : "<"}
        </button>

        <div className="p-4 h-full flex flex-col">
          {/* Tabs */}
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setActiveTab("chart")}
              className={
                activeTab === "chart"
                  ? "px-3 py-1 rounded bg-blue-600 text-white"
                  : "px-3 py-1 rounded bg-gray-200"
              }
            >
              Chart Preview
            </button>

            <button
              onClick={() => setActiveTab("data")}
              className={
                activeTab === "data"
                  ? "px-3 py-1 rounded bg-blue-600 text-white"
                  : "px-3 py-1 rounded bg-gray-200"
              }
            >
              Data Preview
            </button>
          </div>

          {/* Inside panel */}
          <div className="flex-1 border rounded-md overflow-hidden">
            {activeTab === "chart" && chartConfig && (
              <EChartRenderer config={chartConfig} ref={chartRef} />
            )}

            {activeTab === "chart" && !chartConfig && (
              <p className="p-4 text-center text-gray-500">No chart data found.</p>
            )}

            {activeTab === "data" && jsonData && (
              <DataTable data={jsonData} />
            )}

            {activeTab === "data" && !jsonData && (
              <p className="p-4 text-center text-gray-500">No data table found.</p>
            )}
          </div>

          {/* Download buttons */}
          {chartConfig && activeTab === "chart" && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => chartRef.current?.downloadPNG()}
                className="px-4 py-2 border rounded-md"
              >
                Download PNG
              </button>

              <button
                onClick={() => chartRef.current?.downloadPDF()}
                className="px-4 py-2 border rounded-md"
              >
                Download PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
