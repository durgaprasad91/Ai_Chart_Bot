// ✔️ 4) chartBuilders.js
// Returns FINAL echarts config:
// buildPieChart
// buildDonutChart
// buildCompareChart
// buildLineChart
// buildScatterChart
// buildFallbackBar


// lib/chart/chartBuilders.js
/**
 * Build ECharts config objects. These replicate the shapes returned by the
 * original single-file implementation. No UI/logic changes.
 */

export function buildCompareChart(prompt, A, B, sums) {
  return {
    config: {
      title: { text: prompt, left: "center", top: 10 },
      tooltip: { trigger: "item", formatter: params => `${params.name}<br/>Total: ${params.value}` },
      xAxis: { type: "category", data: [A, B] },
      yAxis: { type: "value" },
      series: [{ type: "bar", data: [sums[A], sums[B]], itemStyle: { color: "#4f46e5" } }]
    }
  };
}

export function buildPieChart(prompt, catCol, seriesData, chartType) {
  const legendPlacement = seriesData.length <= 10
    ? { orient: "horizontal", top: 40, left: "center" }
    : { orient: "vertical", right: 10, top: 40, bottom: 20, width: 140, type: "scroll" };

  return {
    config: {
      title: { text: prompt || `Distribution by ${catCol}`, left: "center", top: 10 },
      tooltip: {
        trigger: "item",
        formatter: params => `${params.name}<br/>Total: ${params.value} (${params.percent}%)<br/>Rows: ${params.data.rows || 0}`
      },
      legend: legendPlacement,
      series: [{
        type: "pie",
        radius: chartType === "donut" ? ["30%", "70%"] : "70%",
        center: ["50%", "55%"],
        data: seriesData,
        label: { formatter: "{b}: {c}" },
        emphasis: { itemStyle: { shadowBlur: 15, shadowColor: "rgba(0,0,0,0.3)", scale: true } }
      }]
    }
  };
}

/**
 * buildLineChart:
 * - chartType param: if 'area' will render a gradient area; otherwise renders normal line.
 */
export function buildLineChart(prompt, measure, labels, values, dateCol, chartType = "line") {
  const isArea = chartType === "area";
  const areaStyle = isArea
    ? {
        // subtle vertical gradient
        color: {
          type: "linear",
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: "rgba(79,70,229,0.35)" },
            { offset: 1, color: "rgba(79,70,229,0.05)" }
          ]
        }
      }
    : null;

  return {
    config: {
      title: { text: prompt || `${measure} by ${dateCol}`, left: "center" },
      tooltip: { trigger: "axis", formatter: params => `${params[0].axisValue}<br/>Total: ${params[0].data}` },
      xAxis: { type: "category", data: labels, axisLabel: { rotate: 45, interval: 0 } },
      yAxis: { type: "value" },
      dataZoom: [{ type: "inside", xAxisIndex: 0 }],
      series: [{
        type: "line",
        data: values,
        smooth: true,
        areaStyle: isArea ? areaStyle : null,
        itemStyle: { color: "#4f46e5" }
      }]
    }
  };
}

export function buildScatterChart(prompt, a, b, pts) {
  return {
    config: {
      title: { text: prompt || `${a} vs ${b}`, left: "center" },
      tooltip: { trigger: "item", formatter: p => `${a}: ${p.value[0]}<br/>${b}: ${p.value[1]}` },
      xAxis: { name: a, type: "value" },
      yAxis: { name: b, type: "value" },
      series: [{ type: "scatter", data: pts }]
    }
  };
}

/**
 * Horizontal bar builder (ECharts style):
 * xAxis = value, yAxis = category
 */
export function buildHorizontalBar(prompt, measureCol, labelCol, labelsOut, valuesOut) {
  return {
    config: {
      title: { text: prompt || `${measureCol} by ${labelCol}`, left: "center", top: 10 },
      tooltip: { trigger: "axis", formatter: params => `${params[0].name}<br/>Total: ${params[0].value}` },
      xAxis: { type: "value" },
      yAxis: { type: "category", data: labelsOut, axisLabel: { interval: 0 } },
      dataZoom: [{ type: "inside", yAxisIndex: 0 }],
      series: [{ type: "bar", data: valuesOut, itemStyle: { color: "#4f46e5" } }]
    }
  };
}

export function buildFallbackBar(prompt, measureCol, labelCol, labelsOut, valuesOut) {
  return {
    config: {
      title: { text: prompt || `${measureCol} by ${labelCol}`, left: "center", top: 10 },
      tooltip: { trigger: "axis", formatter: params => `${params[0].axisValue}<br/>Total: ${params[0].data}` },
      xAxis: { type: "category", data: labelsOut, axisLabel: { rotate: 45, interval: 0 } },
      yAxis: { type: "value" },
      dataZoom: [{ type: "inside", xAxisIndex: 0 }],
      series: [{ type: "bar", data: valuesOut, itemStyle: { color: "#4f46e5" } }]
    }
  };
}
