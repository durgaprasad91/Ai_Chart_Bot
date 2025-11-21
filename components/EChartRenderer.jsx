"use client";

import React, { useRef, forwardRef, useImperativeHandle } from "react";
import dynamic from "next/dynamic";

// Load ECharts client-only
const ReactECharts = dynamic(() => import("echarts-for-react"), {
  ssr: false,
});

// Lazy-load jsPDF only in browser
let jsPDF = null;
if (typeof window !== "undefined") {
  import("jspdf").then((mod) => {
    jsPDF = mod.default;
  });
}

const EChartRenderer = forwardRef(({ config }, ref) => {
  const chartRef = useRef(null);

  /** Store ECharts instance */
  const handleReady = (instance) => {
    chartRef.current = instance;
  };

  /** Generate PNG & trigger download */
  const downloadPNG = () => {
    const chart = chartRef.current;
    if (!chart) {
      console.error("ECharts instance not available");
      return;
    }

    const dataURL = chart.getDataURL({
      type: "png",
      pixelRatio: 3,
      backgroundColor: "#fff",
    });

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "chart.png";
    link.click();
  };

  /** Generate PDF */
  const downloadPDF = () => {
    const chart = chartRef.current;
    if (!chart) {
      console.error("ECharts instance not available");
      return;
    }
    if (!jsPDF) {
      console.error("jsPDF is still loading");
      return;
    }

    const pdf = new jsPDF("l", "pt", "a4");
    const imgData = chart.getDataURL({
      type: "png",
      pixelRatio: 3,
      backgroundColor: "#fff",
    });

    pdf.addImage(imgData, "PNG", 20, 20, 800, 500);
    pdf.save("chart.pdf");
  };

  /** Expose download methods to parent */
  useImperativeHandle(ref, () => ({
    downloadPNG,
    downloadPDF,
  }));

  return (
    <div className="w-full">
      <ReactECharts
        option={config}
        notMerge
        lazyUpdate
        onChartReady={handleReady}
        style={{ height: "600px", width: "100%" }}
      />
    </div>
  );
});

EChartRenderer.displayName = "EChartRenderer";
export default EChartRenderer;
