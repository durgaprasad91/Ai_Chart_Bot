// pages/api/ai-chart-echarts.js
export const config = { api: { bodyParser: { sizeLimit: "25mb" } } };

import {
  normalize,
  sampleValues,
  isNumericSample,
  parseDateSafe,
  formatDate
} from "../../lib/chart/normalize";

import {
  findExact,
  findFuzzy,
  extractCompareTokens,
  detectCommonColumns
} from "../../lib/chart/detection";

import {
  sumByCategory,
  groupByDate,
  compareTokens
} from "../../lib/chart/aggregation";

import {
  buildCompareChart,
  buildPieChart,
  buildLineChart,
  buildScatterChart,
  buildFallbackBar,
  buildHorizontalBar
} from "../../lib/chart/chartBuilders";

export default function handler(req, res) {
  try {
    const { data, prompt } = req.body;
    if (!data || !Array.isArray(data) || data.length === 0) {
      return res.status(400).json({ error: "No data provided." });
    }

    // filter out totally empty rows
    const rows = data.filter(r => r && typeof r === "object" && Object.values(r).some(v => v !== null && v !== ""));
    if (!rows.length) return res.status(400).json({ error: "Dataset empty." });

    // columns list (trimmed)
    const columns = Object.keys(rows[0]).map(c => c.trim());
    const lowerPrompt = (prompt || "").toLowerCase();
    const tokens = (prompt || "").split(/[\s,._()]+/).filter(Boolean);

    // common semantic candidates
    const { salesCol, dateCol, categoryCol, regionCol, genderCol, indexLike, getSample } = detectCommonColumns(columns, rows);

    // 1) explicit column mention (exact token match)
    let explicitCol = findExact(columns, tokens);

    // 2) semantic preference from prompt words
    if (!explicitCol) {
      if (lowerPrompt.includes("category") && categoryCol) explicitCol = categoryCol;
      if (lowerPrompt.includes("region") && regionCol) explicitCol = regionCol;
      if (lowerPrompt.includes("gender") && genderCol) explicitCol = genderCol;
      if (lowerPrompt.includes("date") && dateCol) explicitCol = dateCol;
    }

    // 3) fuzzy fallback
    if (!explicitCol) explicitCol = findFuzzy(columns, tokens);

    // choose measure/value column
    let valueCol = salesCol || columns.find(c => isNumericSample(sampleValues(rows, c, 12)));
    if (!valueCol) valueCol = columns[1] || columns[0];

    // chart type detection (priority pie/donut)
    let chartType = null;
    if (/donut|doughnut/i.test(prompt || "")) chartType = "donut";
    else if (/pie/i.test(prompt || "")) chartType = "pie";
    else if (/scatter|correlation/i.test(prompt || "")) chartType = "scatter";
    else if (/line|trend|over time|monthly|daily|weekly/i.test(prompt || "")) chartType = "line";
    else if (/area/i.test(prompt || "")) chartType = "area";
    else if (/bar|column/i.test(prompt || "")) chartType = "bar";

    // horizontal detection (bars displayed horizontally)
    const horizontalBarRequested = /horizontal|sideways|bar horizontally|horizontal bar|bar rotated/i.test(lowerPrompt);

    // Compare tokens handling (explicit values like "north vs west")
    const cmp = extractCompareTokens(prompt || "");
    if (cmp) {
      const [A, B] = cmp; // lowercased tokens
      // choose categorical column to search for these values
      let catCol = explicitCol && !isNumericSample(sampleValues(rows, explicitCol, 12)) ? explicitCol
                 : (regionCol || categoryCol || genderCol || columns.find(c => !isNumericSample(sampleValues(rows, c, 12))));
      if (!catCol) return res.status(400).json({ error: `No categorical column found to compare "${A}" vs "${B}".` });

      const { sums, rowsCount } = compareTokens(rows, catCol, valueCol, A, B);

      if (rowsCount[A] === 0 || rowsCount[B] === 0) {
        const missing = [];
        if (rowsCount[A] === 0) missing.push(A);
        if (rowsCount[B] === 0) missing.push(B);
        return res.status(400).json({ error: `Requested compare values not found in data: ${missing.join(", ")}.` });
      }

      return res.status(200).json(buildCompareChart(prompt, A, B, sums));
    }

    // Pie / Donut logic / distribution
    const wantsPie = chartType === "pie" || chartType === "donut" ||
      /distribution|share|split|percent|percentage/i.test(lowerPrompt);

    if (wantsPie) {
      let catCol = explicitCol && !isNumericSample(sampleValues(rows, explicitCol, 12)) ? explicitCol
                 : (categoryCol || regionCol || genderCol || columns.find(c => !isNumericSample(sampleValues(rows, c, 12))));
      if (!catCol) return res.status(400).json({ error: "No categorical column found to build a pie chart." });

      const { series } = sumByCategory(rows, catCol, valueCol);
      if (!series.length) return res.status(400).json({ error: "No data to display in pie chart." });

      return res.status(200).json(buildPieChart(prompt, catCol, series, chartType));
    }

    // Time-series detection
    const wantsTime = /time|over time|monthly|daily|weekly|trend|by month|by year|date/i.test(lowerPrompt);
    if (wantsTime && dateCol) {
      const measure = valueCol;
      const { labels, values } = groupByDate(rows, dateCol, measure);
      // pass chartType so area gets gradient if requested
      return res.status(200).json(buildLineChart(prompt, measure, labels, values, dateCol, chartType));
    }

    // Scatter detection
    if (/scatter|correlation|correlat|vs|compare/i.test(lowerPrompt)) {
      const numericCols = columns.filter(c => isNumericSample(sampleValues(rows, c, 12)));
      if (numericCols.length >= 2) {
        const a = numericCols[0], b = numericCols[1];
        const pts = rows.map(r => [Number(r[a]) || 0, Number(r[b]) || 0]);
        return res.status(200).json(buildScatterChart(prompt, a, b, pts));
      }
    }

    // Fallback: group by best categorical label
    const candidateLabels = columns.filter(c => !isNumericSample(sampleValues(rows, c, 12)) && c !== indexLike);
    const labelCol = candidateLabels[0] || columns[0];
    const measureCol = valueCol || columns.find(c => isNumericSample(sampleValues(rows, c, 12))) || columns[1];

    const grouped = {};
    for (const r of rows) {
      const key = normalize(r[labelCol]) || "Unknown";
      grouped[key] = (grouped[key] || 0) + (Number(r[measureCol]) || 0);
    }
    const labelsOut = Object.keys(grouped);
    const valuesOut = labelsOut.map(l => grouped[l]);

    if (!labelsOut.length) return res.status(400).json({ error: "No usable labels found to render a chart." });

    // If horizontal requested, build horizontal bar
    if (horizontalBarRequested) {
      return res.status(200).json(buildHorizontalBar(prompt, measureCol, labelCol, labelsOut, valuesOut));
    }

    return res.status(200).json(buildFallbackBar(prompt, measureCol, labelCol, labelsOut, valuesOut));
  } catch (err) {
    console.error("AI chart error:", err);
    return res.status(500).json({ error: "Chart generation failed." });
  }
}
