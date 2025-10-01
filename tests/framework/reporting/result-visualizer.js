/**
 * Test Result Visualization System
 * Phase 3.9 - Task T065
 *
 * Provides comprehensive visualization capabilities for test results,
 * including charts, graphs, and interactive dashboards.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Visualization Types
 */
export const VisualizationType = {
  BAR_CHART: 'bar_chart',
  LINE_CHART: 'line_chart',
  PIE_CHART: 'pie_chart',
  SCATTER_PLOT: 'scatter_plot',
  HEATMAP: 'heatmap',
  TIMELINE: 'timeline',
  TREE_MAP: 'tree_map',
  BUBBLE_CHART: 'bubble_chart',
  RADAR_CHART: 'radar_chart',
  GAUGE: 'gauge'
};

/**
 * Chart Formats
 */
export const ChartFormat = {
  SVG: 'svg',
  CANVAS: 'canvas',
  HTML: 'html',
  PNG: 'png',
  PDF: 'pdf',
  JSON: 'json'
};

/**
 * Color Schemes
 */
export const ColorScheme = {
  DEFAULT: ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#34495e', '#e67e22'],
  ACCESSIBILITY: ['#005a9c', '#ff8c00', '#00a652', '#dc143c', '#9370db', '#20b2aa', '#696969', '#ff6347'],
  MONOCHROME: ['#2c3e50', '#34495e', '#7f8c8d', '#95a5a6', '#bdc3c7', '#ecf0f1', '#d5dbdb', '#aeb6bf'],
  VIBRANT: ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff', '#06d6a0', '#118ab2', '#ef476f'],
  PASTEL: ['#ffd6ba', '#ffbae1', '#bde0ff', '#c2dedb', '#f7d8bf', '#ffdab9', '#e8dff5', '#f1c0e8'],
  CORPORATE: ['#003f5c', '#2f4b7c', '#665191', '#a05195', '#d45087', '#f95d6a', '#ff7c43', '#ffa600']
};

/**
 * Data Aggregation Methods
 */
export const AggregationMethod = {
  SUM: 'sum',
  AVG: 'avg',
  MIN: 'min',
  MAX: 'max',
  COUNT: 'count',
  PERCENTILE: 'percentile',
  MEDIAN: 'median',
  MODE: 'mode'
};

/**
 * Visualization Data Point
 */
export class VisualizationDataPoint {
  constructor({
    x,
    y,
    z,
    value,
    label,
    category,
    timestamp,
    metadata = {},
    color = null,
    size = null
  }) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.value = value;
    this.label = label;
    this.category = category;
    this.timestamp = timestamp;
    this.metadata = metadata;
    this.color = color;
    this.size = size;
  }
}

/**
 * Chart Configuration
 */
export class ChartConfig {
  constructor({
    type,
    title = '',
    subtitle = '',
    width = 800,
    height = 600,
    margin = { top: 20, right: 20, bottom: 40, left: 60 },
    colors = ColorScheme.DEFAULT,
    showLegend = true,
    showGrid = true,
    showTooltip = true,
    animation = true,
    responsive = true,
    theme = 'light',
    xAxis = {},
    yAxis = {},
    zAxis = {},
    dataLabels = {},
    ...options
  }) {
    this.type = type;
    this.title = title;
    this.subtitle = subtitle;
    this.width = width;
    this.height = height;
    this.margin = margin;
    this.colors = colors;
    this.showLegend = showLegend;
    this.showGrid = showGrid;
    this.showTooltip = showTooltip;
    this.animation = animation;
    this.responsive = responsive;
    this.theme = theme;
    this.xAxis = xAxis;
    this.yAxis = yAxis;
    this.zAxis = zAxis;
    this.dataLabels = dataLabels;
    this.options = options;
  }
}

/**
 * Chart Renderer
 */
export class ChartRenderer {
  constructor(options = {}) {
    this.options = {
      defaultFormat: options.defaultFormat || ChartFormat.SVG,
      defaultWidth: options.defaultWidth || 800,
      defaultHeight: options.defaultHeight || 600,
      defaultTheme: options.defaultTheme || 'light',
      enableAnimations: options.enableAnimations !== false,
      enableInteractions: options.enableInteractions !== false,
      enableExport: options.enableExport !== false,
      ...options
    };

    this.renderers = new Map();
    this.initializeRenderers();
  }

  initializeRenderers() {
    this.renderers.set(ChartFormat.SVG, new SvgRenderer(this.options));
    this.renderers.set(ChartFormat.HTML, new HtmlRenderer(this.options));
    this.renderers.set(ChartFormat.JSON, new JsonRenderer(this.options));
  }

  async renderChart(config, data, format = this.options.defaultFormat) {
    const renderer = this.renderers.get(format);
    if (!renderer) {
      throw new Error(`Unsupported format: ${format}`);
    }

    return await renderer.render(config, data);
  }

  async renderMultipleCharts(charts, format = this.options.defaultFormat) {
    const results = [];
    for (const chart of charts) {
      const result = await this.renderChart(chart.config, chart.data, format);
      results.push(result);
    }
    return results;
  }
}

/**
 * SVG Renderer
 */
class SvgRenderer {
  constructor(options) {
    this.options = options;
  }

  async render(config, data) {
    let svgContent = `<svg width="${config.width}" height="${config.height}" xmlns="http://www.w3.org/2000/svg">`;

    // Add styles
    svgContent += this.generateStyles(config);

    // Add title
    if (config.title) {
      svgContent += `<text x="${config.width / 2}" y="30" text-anchor="middle" font-size="20" font-weight="bold" fill="#333">${config.title}</text>`;
    }

    // Add subtitle
    if (config.subtitle) {
      svgContent += `<text x="${config.width / 2}" y="50" text-anchor="middle" font-size="14" fill="#666">${config.subtitle}</text>`;
    }

    // Render based on chart type
    switch (config.type) {
      case VisualizationType.BAR_CHART:
        svgContent += this.renderBarChart(config, data);
        break;
      case VisualizationType.LINE_CHART:
        svgContent += this.renderLineChart(config, data);
        break;
      case VisualizationType.PIE_CHART:
        svgContent += this.renderPieChart(config, data);
        break;
      case VisualizationType.SCATTER_PLOT:
        svgContent += this.renderScatterPlot(config, data);
        break;
      case VisualizationType.HEATMAP:
        svgContent += this.renderHeatmap(config, data);
        break;
      default:
        throw new Error(`Unsupported chart type: ${config.type}`);
    }

    svgContent += '</svg>';
    return svgContent;
  }

  generateStyles(config) {
    return `
      <defs>
        <style>
          .chart-title { font-family: Arial, sans-serif; font-size: 18px; font-weight: bold; fill: #333; }
          .chart-subtitle { font-family: Arial, sans-serif; font-size: 14px; fill: #666; }
          .axis-label { font-family: Arial, sans-serif; font-size: 12px; fill: #666; }
          .axis-line { stroke: #ccc; stroke-width: 1; }
          .grid-line { stroke: #eee; stroke-width: 1; stroke-dasharray: 5,5; }
          .bar { transition: all 0.3s ease; cursor: pointer; }
          .bar:hover { opacity: 0.8; }
          .line { fill: none; stroke-width: 2; }
          .point { r: 4; cursor: pointer; }
          .point:hover { r: 6; }
          .legend-text { font-family: Arial, sans-serif; font-size: 12px; fill: #333; }
        </style>
      </defs>
    `;
  }

  renderBarChart(config, data) {
    const margin = config.margin;
    const chartWidth = config.width - margin.left - margin.right;
    const chartHeight = config.height - margin.top - margin.bottom;

    // Group data by category
    const groupedData = this.groupDataByCategory(data);
    const categories = Object.keys(groupedData);
    const maxValue = Math.max(...Object.values(groupedData).flat().map(d => d.value));

    const barWidth = chartWidth / categories.length * 0.8;
    const barSpacing = chartWidth / categories.length * 0.2;

    let svg = `<g transform="translate(${margin.left}, ${margin.top})">`;

    // Add grid lines
    if (config.showGrid) {
      for (let i = 0; i <= 10; i++) {
        const y = chartHeight - (i * chartHeight / 10);
        svg += `<line x1="0" y1="${y}" x2="${chartWidth}" y2="${y}" class="grid-line"/>`;
      }
    }

    // Render bars
    categories.forEach((category, index) => {
      const categoryData = groupedData[category];
      const categoryValue = categoryData.reduce((sum, d) => sum + d.value, 0);
      const barHeight = (categoryValue / maxValue) * chartHeight;
      const x = index * (barWidth + barSpacing) + barSpacing / 2;
      const y = chartHeight - barHeight;
      const color = config.colors[index % config.colors.length];

      svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="${color}" class="bar">
        <title>${category}: ${categoryValue}</title>
      </rect>`;

      // Add value label
      svg += `<text x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle" class="axis-label">${categoryValue}</text>`;

      // Add category label
      svg += `<text x="${x + barWidth / 2}" y="${chartHeight + 20}" text-anchor="middle" class="axis-label">${category}</text>`;
    });

    // Add axes
    svg += `<line x1="0" y1="${chartHeight}" x2="${chartWidth}" y2="${chartHeight}" class="axis-line"/>`;
    svg += `<line x1="0" y1="0" x2="0" y2="${chartHeight}" class="axis-line"/>`;

    svg += '</g>';

    // Add legend
    if (config.showLegend) {
      svg += this.renderLegend(config, categories);
    }

    return svg;
  }

  renderLineChart(config, data) {
    const margin = config.margin;
    const chartWidth = config.width - margin.left - margin.right;
    const chartHeight = config.height - margin.top - margin.bottom;

    // Group data by category
    const groupedData = this.groupDataByCategory(data);
    const categories = Object.keys(groupedData);
    const allValues = Object.values(groupedData).flat();
    const minValue = Math.min(...allValues.map(d => d.value));
    const maxValue = Math.max(...allValues.map(d => d.value));
    const valueRange = maxValue - minValue;

    let svg = `<g transform="translate(${margin.left}, ${margin.top})">`;

    // Add grid lines
    if (config.showGrid) {
      for (let i = 0; i <= 10; i++) {
        const y = chartHeight - (i * chartHeight / 10);
        svg += `<line x1="0" y1="${y}" x2="${chartWidth}" y2="${y}" class="grid-line"/>`;
      }
    }

    // Render lines for each category
    categories.forEach((category, categoryIndex) => {
      const categoryData = groupedData[category].sort((a, b) => a.x - b.x);
      const color = config.colors[categoryIndex % config.colors.length];

      let pathData = '';
      categoryData.forEach((point, index) => {
        const x = (point.x / Math.max(...allValues.map(d => d.x))) * chartWidth;
        const y = chartHeight - ((point.value - minValue) / valueRange) * chartHeight;

        if (index === 0) {
          pathData += `M ${x} ${y}`;
        } else {
          pathData += ` L ${x} ${y}`;
        }

        // Add data points
        svg += `<circle cx="${x}" cy="${y}" fill="${color}" class="point">
          <title>${category}: ${point.value}</title>
        </circle>`;
      });

      svg += `<path d="${pathData}" stroke="${color}" class="line"/>`;
    });

    // Add axes
    svg += `<line x1="0" y1="${chartHeight}" x2="${chartWidth}" y2="${chartHeight}" class="axis-line"/>`;
    svg += `<line x1="0" y1="0" x2="0" y2="${chartHeight}" class="axis-line"/>`;

    svg += '</g>';

    // Add legend
    if (config.showLegend) {
      svg += this.renderLegend(config, categories);
    }

    return svg;
  }

  renderPieChart(config, data) {
    const margin = config.margin;
    const chartWidth = config.width - margin.left - margin.right;
    const chartHeight = config.height - margin.top - margin.bottom;
    const centerX = chartWidth / 2;
    const centerY = chartHeight / 2;
    const radius = Math.min(chartWidth, chartHeight) / 3;

    // Group data by category
    const groupedData = this.groupDataByCategory(data);
    const categories = Object.keys(groupedData);
    const total = Object.values(groupedData).flat().reduce((sum, d) => sum + d.value, 0);

    let svg = `<g transform="translate(${margin.left}, ${margin.top})">`;

    let currentAngle = 0;
    categories.forEach((category, index) => {
      const categoryData = groupedData[category];
      const categoryValue = categoryData.reduce((sum, d) => sum + d.value, 0);
      const percentage = categoryValue / total;
      const angle = percentage * 2 * Math.PI;
      const color = config.colors[index % config.colors.length];

      // Calculate pie slice
      const x1 = centerX + radius * Math.cos(currentAngle);
      const y1 = centerY + radius * Math.sin(currentAngle);
      const x2 = centerX + radius * Math.cos(currentAngle + angle);
      const y2 = centerY + radius * Math.sin(currentAngle + angle);

      const largeArcFlag = angle > Math.PI ? 1 : 0;

      svg += `<path d="M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z"
               fill="${color}" stroke="white" stroke-width="2" class="bar">
        <title>${category}: ${categoryValue} (${(percentage * 100).toFixed(1)}%)</title>
      </path>`;

      // Add label
      const labelAngle = currentAngle + angle / 2;
      const labelX = centerX + (radius * 0.7) * Math.cos(labelAngle);
      const labelY = centerY + (radius * 0.7) * Math.sin(labelAngle);
      svg += `<text x="${labelX}" y="${labelY}" text-anchor="middle" class="axis-label">${(percentage * 100).toFixed(1)}%</text>`;

      currentAngle += angle;
    });

    svg += '</g>';

    // Add legend
    if (config.showLegend) {
      svg += this.renderLegend(config, categories);
    }

    return svg;
  }

  renderScatterPlot(config, data) {
    const margin = config.margin;
    const chartWidth = config.width - margin.left - margin.right;
    const chartHeight = config.height - margin.top - margin.bottom;

    const xValues = data.map(d => d.x);
    const yValues = data.map(d => d.y);
    const minX = Math.min(...xValues);
    const maxX = Math.max(...xValues);
    const minY = Math.min(...yValues);
    const maxY = Math.max(...yValues);

    const xRange = maxX - minX;
    const yRange = maxY - minY;

    let svg = `<g transform="translate(${margin.left}, ${margin.top})">`;

    // Add grid lines
    if (config.showGrid) {
      for (let i = 0; i <= 10; i++) {
        const y = chartHeight - (i * chartHeight / 10);
        svg += `<line x1="0" y1="${y}" x2="${chartWidth}" y2="${y}" class="grid-line"/>`;
        const x = (i * chartWidth / 10);
        svg += `<line x1="${x}" y1="0" x2="${x}" y2="${chartHeight}" class="grid-line"/>`;
      }
    }

    // Render points
    data.forEach((point, index) => {
      const x = ((point.x - minX) / xRange) * chartWidth;
      const y = chartHeight - ((point.y - minY) / yRange) * chartHeight;
      const color = config.colors[index % config.colors.length];
      const size = point.size || 6;

      svg += `<circle cx="${x}" cy="${y}" r="${size}" fill="${color}" class="point">
        <title>${point.label || ''}: (${point.x}, ${point.y})</title>
      </circle>`;
    });

    // Add axes
    svg += `<line x1="0" y1="${chartHeight}" x2="${chartWidth}" y2="${chartHeight}" class="axis-line"/>`;
    svg += `<line x1="0" y1="0" x2="0" y2="${chartHeight}" class="axis-line"/>`;

    svg += '</g>';

    return svg;
  }

  renderHeatmap(config, data) {
    const margin = config.margin;
    const chartWidth = config.width - margin.left - margin.right;
    const chartHeight = config.height - margin.top - margin.bottom;

    // Group data by x and y categories
    const xCategories = [...new Set(data.map(d => d.x))];
    const yCategories = [...new Set(data.map(d => d.y))];
    const values = data.map(d => d.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const cellWidth = chartWidth / xCategories.length;
    const cellHeight = chartHeight / yCategories.length;

    let svg = `<g transform="translate(${margin.left}, ${margin.top})">`;

    // Render heatmap cells
    yCategories.forEach((yCategory, yIndex) => {
      xCategories.forEach((xCategory, xIndex) => {
        const cellData = data.find(d => d.x === xCategory && d.y === yCategory);
        const value = cellData ? cellData.value : 0;
        const normalizedValue = (value - minValue) / (maxValue - minValue);
        const color = this.interpolateColor(normalizedValue);

        const x = xIndex * cellWidth;
        const y = yIndex * cellHeight;

        svg += `<rect x="${x}" y="${y}" width="${cellWidth}" height="${cellHeight}" fill="${color}" stroke="white">
          <title>${xCategory} x ${yCategory}: ${value}</title>
        </rect>`;

        // Add value label
        svg += `<text x="${x + cellWidth / 2}" y="${y + cellHeight / 2}" text-anchor="middle" class="axis-label">${value}</text>`;
      });
    });

    // Add labels
    xCategories.forEach((category, index) => {
      svg += `<text x="${index * cellWidth + cellWidth / 2}" y="${chartHeight + 20}" text-anchor="middle" class="axis-label">${category}</text>`;
    });

    yCategories.forEach((category, index) => {
      svg += `<text x="-10" y="${index * cellHeight + cellHeight / 2}" text-anchor="end" class="axis-label">${category}</text>`;
    });

    svg += '</g>';

    return svg;
  }

  renderLegend(config, categories) {
    if (!categories.length) return '';

    const legendY = config.height - 30;
    const legendItemWidth = 120;
    const legendStartX = (config.width - categories.length * legendItemWidth) / 2;

    let legend = `<g transform="translate(${legendStartX}, ${legendY})">`;

    categories.forEach((category, index) => {
      const x = index * legendItemWidth;
      const color = config.colors[index % config.colors.length];

      legend += `<rect x="${x}" y="0" width="15" height="15" fill="${color}"/>`;
      legend += `<text x="${x + 20}" y="12" class="legend-text">${category}</text>`;
    });

    legend += '</g>';
    return legend;
  }

  groupDataByCategory(data) {
    const grouped = {};
    data.forEach(point => {
      if (!grouped[point.category]) {
        grouped[point.category] = [];
      }
      grouped[point.category].push(point);
    });
    return grouped;
  }

  interpolateColor(value) {
    // Simple color interpolation from blue to red
    const r = Math.floor(255 * value);
    const b = Math.floor(255 * (1 - value));
    return `rgb(${r}, 0, ${b})`;
  }
}

/**
 * HTML Renderer
 */
class HtmlRenderer {
  constructor(options) {
    this.options = options;
  }

  async render(config, data) {
    const html = this.generateHtmlChart(config, data);
    return html;
  }

  generateHtmlChart(config, data) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.title || 'Chart'}</title>
    <style>
        .chart-container {
            width: ${config.width}px;
            height: ${config.height}px;
            margin: 0 auto;
            font-family: Arial, sans-serif;
        }
        .chart-title {
            text-align: center;
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #333;
        }
        .chart-subtitle {
            text-align: center;
            font-size: 14px;
            color: #666;
            margin-bottom: 20px;
        }
        .chart-area {
            width: 100%;
            height: ${config.height - 100}px;
            border: 1px solid #ddd;
            position: relative;
        }
        .data-point {
            position: absolute;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .data-point:hover {
            transform: scale(1.1);
        }
        .tooltip {
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 12px;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        .legend {
            display: flex;
            justify-content: center;
            margin-top: 20px;
        }
        .legend-item {
            display: flex;
            align-items: center;
            margin: 0 10px;
        }
        .legend-color {
            width: 15px;
            height: 15px;
            margin-right: 5px;
        }
    </style>
</head>
<body>
    <div class="chart-container">
        ${config.title ? `<div class="chart-title">${config.title}</div>` : ''}
        ${config.subtitle ? `<div class="chart-subtitle">${config.subtitle}</div>` : ''}
        <div class="chart-area" id="chart-area">
            <!-- Chart will be rendered here -->
        </div>
        ${config.showLegend ? `<div class="legend" id="legend"></div>` : ''}
    </div>
    <div class="tooltip" id="tooltip"></div>
    <script>
        // Simple chart rendering logic
        const data = ${JSON.stringify(data)};
        const config = ${JSON.stringify(config)};
        const chartArea = document.getElementById('chart-area');

        // This is a placeholder - in a real implementation,
        // you would use a charting library like Chart.js or D3.js
        chartArea.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #666;">Chart visualization would be rendered here</div>';

        // Add legend items if needed
        if (config.showLegend) {
            const legend = document.getElementById('legend');
            const categories = [...new Set(data.map(d => d.category))];

            categories.forEach((category, index) => {
                const legendItem = document.createElement('div');
                legendItem.className = 'legend-item';
                legendItem.innerHTML = \`
                    <div class="legend-color" style="background-color: ${config.colors[index % config.colors.length]}"></div>
                    <span>${category}</span>
                \`;
                legend.appendChild(legendItem);
            });
        }
    </script>
</body>
</html>`;
  }
}

/**
 * JSON Renderer
 */
class JsonRenderer {
  constructor(options) {
    this.options = options;
  }

  async render(config, data) {
    const chartData = {
      config,
      data,
      metadata: {
        generatedAt: new Date().toISOString(),
        format: 'json',
        version: '1.0.0'
      }
    };

    return JSON.stringify(chartData, null, 2);
  }
}

/**
 * Test Result Visualizer
 */
export class TestResultVisualizer {
  constructor(options = {}) {
    this.options = {
      chartRenderer: new ChartRenderer(options),
      defaultChartWidth: options.defaultChartWidth || 800,
      defaultChartHeight: options.defaultChartHeight || 600,
      enableInteractivity: options.enableInteractivity !== false,
      enableAnimations: options.enableAnimations !== false,
      exportFormats: options.exportFormats || [ChartFormat.SVG, ChartFormat.HTML, ChartFormat.JSON],
      ...options
    };
  }

  async generateExecutionTimeChart(results, options = {}) {
    const config = new ChartConfig({
      type: VisualizationType.BAR_CHART,
      title: 'Test Execution Times',
      subtitle: 'Duration by test case',
      width: options.width || this.options.defaultChartWidth,
      height: options.height || this.options.defaultChartHeight,
      colors: options.colors || ColorScheme.DEFAULT,
      ...options
    });

    const data = results.map(result => new VisualizationDataPoint({
      x: results.indexOf(result),
      y: 0,
      value: result.duration || 0,
      label: result.name,
      category: result.category || 'general',
      timestamp: result.timestamp
    }));

    return await this.options.chartRenderer.renderChart(config, data, options.format || ChartFormat.SVG);
  }

  async generateSuccessRateChart(results, options = {}) {
    // Group results by category
    const categoryStats = new Map();

    results.forEach(result => {
      const category = result.category || 'general';
      if (!categoryStats.has(category)) {
        categoryStats.set(category, { total: 0, passed: 0 });
      }
      const stats = categoryStats.get(category);
      stats.total++;
      if (result.status === 'passed' || result.type === 'pass') {
        stats.passed++;
      }
    });

    const data = Array.from(categoryStats.entries()).map(([category, stats]) => new VisualizationDataPoint({
      x: 0,
      y: 0,
      value: (stats.passed / stats.total) * 100,
      label: `${category} (${stats.passed}/${stats.total})`,
      category: category
    }));

    const config = new ChartConfig({
      type: VisualizationType.PIE_CHART,
      title: 'Test Success Rate by Category',
      subtitle: 'Percentage of passed tests',
      width: options.width || this.options.defaultChartWidth,
      height: options.height || this.options.defaultChartHeight,
      colors: options.colors || ColorScheme.DEFAULT,
      ...options
    });

    return await this.options.chartRenderer.renderChart(config, data, options.format || ChartFormat.SVG);
  }

  async generatePerformanceTrendChart(results, options = {}) {
    // Sort by timestamp
    const sortedResults = [...results].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));

    const data = sortedResults.map((result, index) => new VisualizationDataPoint({
      x: index,
      y: result.duration || 0,
      value: result.duration || 0,
      label: result.name,
      category: result.category || 'general',
      timestamp: result.timestamp
    }));

    const config = new ChartConfig({
      type: VisualizationType.LINE_CHART,
      title: 'Performance Trend',
      subtitle: 'Test execution time over time',
      width: options.width || this.options.defaultChartWidth,
      height: options.height || this.options.defaultChartHeight,
      colors: options.colors || ColorScheme.DEFAULT,
      ...options
    });

    return await this.options.chartRenderer.renderChart(config, data, options.format || ChartFormat.SVG);
  }

  async generateCoverageHeatmap(coverageData, options = {}) {
    const data = [];

    // Convert coverage data to heatmap format
    Object.entries(coverageData.files || {}).forEach(([filePath, fileCoverage]) => {
      const fileName = path.basename(filePath);
      data.push(new VisualizationDataPoint({
        x: fileName.length > 20 ? fileName.substring(0, 20) + '...' : fileName,
        y: 'Statement',
        value: fileCoverage.statementCoverage || 0
      }));
      data.push(new VisualizationDataPoint({
        x: fileName.length > 20 ? fileName.substring(0, 20) + '...' : fileName,
        y: 'Branch',
        value: fileCoverage.branchCoverage || 0
      }));
      data.push(new VisualizationDataPoint({
        x: fileName.length > 20 ? fileName.substring(0, 20) + '...' : fileName,
        y: 'Function',
        value: fileCoverage.functionCoverage || 0
      }));
    });

    const config = new ChartConfig({
      type: VisualizationType.HEATMAP,
      title: 'Code Coverage Heatmap',
      subtitle: 'Coverage percentage by file and type',
      width: options.width || this.options.defaultChartWidth,
      height: options.height || this.options.defaultChartHeight,
      colors: options.colors || ColorScheme.DEFAULT,
      ...options
    });

    return await this.options.chartRenderer.renderChart(config, data, options.format || ChartFormat.SVG);
  }

  async generateMetricsDashboard(metrics, options = {}) {
    const charts = [];

    // Generate multiple charts for the dashboard
    if (metrics.executionTimes) {
      charts.push({
        config: new ChartConfig({
          type: VisualizationType.BAR_CHART,
          title: 'Average Execution Time',
          width: 400,
          height: 300
        }),
        data: metrics.executionTimes.map((time, index) => new VisualizationDataPoint({
          x: index,
          y: 0,
          value: time,
          label: `Test ${index + 1}`,
          category: 'execution'
        }))
      });
    }

    if (metrics.successRates) {
      charts.push({
        config: new ChartConfig({
          type: VisualizationType.PIE_CHART,
          title: 'Success Rate',
          width: 400,
          height: 300
        }),
        data: Object.entries(metrics.successRates).map(([category, rate]) => new VisualizationDataPoint({
          x: 0,
          y: 0,
          value: rate * 100,
          label: category,
          category: category
        }))
      });
    }

    if (metrics.coverageData) {
      charts.push({
        config: new ChartConfig({
          type: VisualizationType.LINE_CHART,
          title: 'Coverage Trend',
          width: 800,
          height: 300
        }),
        data: metrics.coverageData.map((coverage, index) => new VisualizationDataPoint({
          x: index,
          y: coverage.overall,
          value: coverage.overall,
          label: `Run ${index + 1}`,
          category: 'coverage'
        }))
      });
    }

    return await this.options.chartRenderer.renderMultipleCharts(charts, options.format || ChartFormat.SVG);
  }

  async exportChart(chartData, format, outputPath) {
    if (typeof chartData === 'string') {
      // It's already rendered content
      return fs.writeFile(outputPath, chartData).then(() => outputPath);
    }

    // It's chart config and data that needs to be rendered
    const renderer = this.options.chartRenderer;
    const renderedContent = await renderer.renderChart(chartData.config, chartData.data, format);
    return fs.writeFile(outputPath, renderedContent).then(() => outputPath);
  }

  async generateReport(results, metrics, coverageData, outputPath) {
    const charts = await Promise.all([
      this.generateExecutionTimeChart(results),
      this.generateSuccessRateChart(results),
      this.generatePerformanceTrendChart(results),
      this.generateCoverageHeatmap(coverageData)
    ]);

    const report = {
      title: 'Test Results Dashboard',
      generatedAt: new Date().toISOString(),
      summary: {
        totalTests: results.length,
        passedTests: results.filter(r => r.status === 'passed' || r.type === 'pass').length,
        failedTests: results.filter(r => r.status === 'failed' || r.type === 'fail').length,
        averageDuration: results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length
      },
      charts: charts.map((chart, index) => ({
        id: `chart-${index}`,
        title: ['Execution Times', 'Success Rate', 'Performance Trend', 'Coverage Heatmap'][index],
        content: chart
      })),
      data: {
        results,
        metrics,
        coverageData
      }
    };

    const html = this.generateDashboardHtml(report);
    return fs.writeFile(outputPath, html).then(() => outputPath);
  }

  generateDashboardHtml(report) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Results Dashboard</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .dashboard {
            max-width: 1400px;
            margin: 0 auto;
        }
        .header {
            background: white;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 30px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header h1 {
            margin: 0 0 10px 0;
            color: #2c3e50;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .summary-card .value {
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .summary-card .label {
            color: #666;
            font-size: 0.9em;
        }
        .charts-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(600px, 1fr));
            gap: 30px;
        }
        .chart-container {
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .chart-container h2 {
            margin-top: 0;
            color: #2c3e50;
        }
        .chart-content {
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 400px;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="header">
            <h1>${report.title}</h1>
            <p>Generated: ${new Date(report.generatedAt).toLocaleString()}</p>
        </div>

        <div class="summary">
            <div class="summary-card">
                <div class="value">${report.summary.totalTests}</div>
                <div class="label">Total Tests</div>
            </div>
            <div class="summary-card">
                <div class="value" style="color: #27ae60;">${report.summary.passedTests}</div>
                <div class="label">Passed Tests</div>
            </div>
            <div class="summary-card">
                <div class="value" style="color: #e74c3c;">${report.summary.failedTests}</div>
                <div class="label">Failed Tests</div>
            </div>
            <div class="summary-card">
                <div class="value">${report.summary.averageDuration.toFixed(0)}ms</div>
                <div class="label">Avg Duration</div>
            </div>
        </div>

        <div class="charts-grid">
            ${report.charts.map(chart => `
                <div class="chart-container">
                    <h2>${chart.title}</h2>
                    <div class="chart-content">
                        ${chart.content}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="footer">
            <p>Generated by Test Result Visualizer</p>
        </div>
    </div>
</body>
</html>`;
  }
}

// Export default instance
export default new TestResultVisualizer();