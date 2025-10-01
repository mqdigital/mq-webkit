import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, writeFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class DataVisualizer {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || join(__dirname, '../../../visualizations'),
      formats: options.formats || ['html', 'svg', 'png'],
      theme: options.theme || 'default',
      interactive: options.interactive !== false,
      animations: options.animations !== false,
      responsive: options.responsive !== false,
      includeDataTables: options.includeDataTables !== false,
      customColors: options.customColors || {},
      ...options
    };

    this.themes = {
      default: {
        primary: '#3b82f6',
        secondary: '#10b981',
        warning: '#f59e0b',
        danger: '#ef4444',
        info: '#6366f1',
        background: '#ffffff',
        text: '#1f2937',
        grid: '#e5e7eb'
      },
      dark: {
        primary: '#60a5fa',
        secondary: '#34d399',
        warning: '#fbbf24',
        danger: '#f87171',
        info: '#818cf8',
        background: '#1f2937',
        text: '#f9fafb',
        grid: '#374151'
      }
    };

    this.currentTheme = this.themes[this.options.theme] || this.themes.default;
    this.visualizations = [];
    this.charts = {};

    this.ensureOutputDirectory();
  }

  ensureOutputDirectory() {
    if (!existsSync(this.options.outputDir)) {
      mkdirSync(this.options.outputDir, { recursive: true });
    }
  }

  createLineChart(data, options = {}) {
    const chartId = options.id || `line-chart-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Line Chart',
      xAxis: options.xAxis || { label: 'X Axis', field: 'x' },
      yAxis: options.yAxis || { label: 'Y Axis', field: 'y' },
      width: options.width || 800,
      height: options.height || 400,
      showLegend: options.showLegend !== false,
      showGrid: options.showGrid !== false,
      showPoints: options.showPoints !== false,
      smoothLines: options.smoothLines || false,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'line',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  createBarChart(data, options = {}) {
    const chartId = options.id || `bar-chart-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Bar Chart',
      xAxis: options.xAxis || { label: 'Categories', field: 'label' },
      yAxis: options.yAxis || { label: 'Values', field: 'value' },
      width: options.width || 800,
      height: options.height || 400,
      showLegend: options.showLegend !== false,
      showGrid: options.showGrid !== false,
      horizontal: options.horizontal || false,
      stacked: options.stacked || false,
      groupPadding: options.groupPadding || 0.1,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'bar',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  createPieChart(data, options = {}) {
    const chartId = options.id || `pie-chart-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Pie Chart',
      valueField: options.valueField || 'value',
      labelField: options.labelField || 'label',
      width: options.width || 600,
      height: options.height || 400,
      showLegend: options.showLegend !== false,
      showLabels: options.showLabels !== false,
      showPercentage: options.showPercentage !== false,
      innerRadius: options.innerRadius || 0,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'pie',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  createScatterPlot(data, options = {}) {
    const chartId = options.id || `scatter-plot-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Scatter Plot',
      xAxis: options.xAxis || { label: 'X Axis', field: 'x' },
      yAxis: options.yAxis || { label: 'Y Axis', field: 'y' },
      width: options.width || 800,
      height: options.height || 400,
      showGrid: options.showGrid !== false,
      showTrendline: options.showTrendline || false,
      pointSize: options.pointSize || 6,
      opacity: options.opacity || 0.7,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'scatter',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  createHeatmap(data, options = {}) {
    const chartId = options.id || `heatmap-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Heatmap',
      xAxis: options.xAxis || { label: 'X Axis', field: 'x' },
      yAxis: options.yAxis || { label: 'Y Axis', field: 'y' },
      valueField: options.valueField || 'value',
      width: options.width || 800,
      height: options.height || 400,
      colorScale: options.colorScale || 'sequential',
      showLegend: options.showLegend !== false,
      cellSize: options.cellSize || 20,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'heatmap',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  createTimeline(data, options = {}) {
    const chartId = options.id || `timeline-${Date.now()}`;
    const chartOptions = {
      title: options.title || 'Timeline',
      timeField: options.timeField || 'timestamp',
      valueField: options.valueField || 'value',
      width: options.width || 1000,
      height: options.height || 400,
      showGrid: options.showGrid !== false,
      showMarkers: options.showMarkers !== false,
      ...options
    };

    const chart = {
      id: chartId,
      type: 'timeline',
      data: this.normalizeData(data, chartOptions),
      options: chartOptions
    };

    this.charts[chartId] = chart;
    this.visualizations.push(chart);

    return this.generateVisualization(chart);
  }

  normalizeData(data, options) {
    if (Array.isArray(data)) {
      return data.map(item => {
        if (typeof item === 'object') {
          return item;
        }
        return { value: item };
      });
    } else if (typeof data === 'object') {
      return Object.entries(data).map(([key, value]) => ({
        label: key,
        value: value
      }));
    }
    return [];
  }

  generateVisualization(chart) {
    const results = {};

    if (this.options.formats.includes('html')) {
      results.html = this.generateHtmlChart(chart);
    }

    if (this.options.formats.includes('svg')) {
      results.svg = this.generateSvgChart(chart);
    }

    if (this.options.formats.includes('png')) {
      results.png = this.generatePngChart(chart);
    }

    return results;
  }

  generateHtmlChart(chart) {
    const { id, type, data, options } = chart;
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${options.title}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: ${this.currentTheme.background};
            color: ${this.currentTheme.text};
        }
        .container {
            max-width: ${options.width + 40}px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .chart-container {
            position: relative;
            height: ${options.height}px;
            margin-top: 20px;
        }
        .data-table {
            margin-top: 30px;
            width: 100%;
            border-collapse: collapse;
        }
        .data-table th, .data-table td {
            border: 1px solid ${this.currentTheme.grid};
            padding: 8px;
            text-align: left;
        }
        .data-table th {
            background: ${this.currentTheme.primary}20;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>${options.title}</h1>
        <div class="chart-container">
            <canvas id="${id}"></canvas>
        </div>
        ${this.options.includeDataTables ? this.generateDataTable(data, options) : ''}
    </div>

    <script>
        const ctx = document.getElementById('${id}').getContext('2d');
        const chart = new Chart(ctx, {
            type: '${this.getChartJsType(type)}',
            data: ${this.generateChartData(type, data, options)},
            options: ${this.generateChartOptions(type, options)}
        });
    </script>
</body>
</html>`;

    const filePath = join(this.options.outputDir, `${id}.html`);
    writeFileSync(filePath, html);

    return filePath;
  }

  generateSvgChart(chart) {
    const { id, type, data, options } = chart;
    const svg = this.createSvgStructure(options);

    switch (type) {
      case 'line':
        this.addSvgLineChart(svg, data, options);
        break;
      case 'bar':
        this.addSvgBarChart(svg, data, options);
        break;
      case 'pie':
        this.addSvgPieChart(svg, data, options);
        break;
      case 'scatter':
        this.addSvgScatterPlot(svg, data, options);
        break;
      case 'heatmap':
        this.addSvgHeatmap(svg, data, options);
        break;
      case 'timeline':
        this.addSvgTimeline(svg, data, options);
        break;
    }

    const filePath = join(this.options.outputDir, `${id}.svg`);
    writeFileSync(filePath, svg);

    return filePath;
  }

  createSvgStructure(options) {
    return `<svg width="${options.width}" height="${options.height + 60}" xmlns="http://www.w3.org/2000/svg">
    <style>
        .title { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 20px; font-weight: bold; fill: ${this.currentTheme.text}; }
        .axis-label { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; fill: ${this.currentTheme.text}; }
        .grid-line { stroke: ${this.currentTheme.grid}; stroke-width: 1; opacity: 0.5; }
        .axis-line { stroke: ${this.currentTheme.text}; stroke-width: 2; }
        ${this.options.animations ? `
        .animated-line { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: dash 2s linear forwards; }
        @keyframes dash { to { stroke-dashoffset: 0; } }
        ` : ''}
    </style>
    <text x="${options.width / 2}" y="30" text-anchor="middle" class="title">${options.title}</text>
    <g transform="translate(60, 60)">
        ${options.showGrid ? '<defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="${this.currentTheme.grid}" stroke-width="1"/></pattern></defs>' : ''}
    </g>
</svg>`;
  }

  addSvgLineChart(svg, data, options) {
    const padding = 60;
    const chartWidth = options.width - 2 * padding;
    const chartHeight = options.height - 2 * padding;

    const xValues = data.map(d => d[options.xAxis.field]);
    const yValues = data.map(d => d[options.yAxis.field]);
    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);
    const yMin = Math.min(...yValues);
    const yMax = Math.max(...yValues);

    const xScale = chartWidth / (xMax - xMin);
    const yScale = chartHeight / (yMax - yMin);

    let pathData = '';
    data.forEach((d, i) => {
      const x = padding + (d[options.xAxis.field] - xMin) * xScale;
      const y = padding + chartHeight - (d[options.yAxis.field] - yMin) * yScale;
      pathData += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    });

    svg += `<path d="${pathData}" stroke="${this.currentTheme.primary}" stroke-width="2" fill="none" ${this.options.animations ? 'class="animated-line"' : ''}/>`;

    if (options.showPoints) {
      data.forEach(d => {
        const x = padding + (d[options.xAxis.field] - xMin) * xScale;
        const y = padding + chartHeight - (d[options.yAxis.field] - yMin) * yScale;
        svg += `<circle cx="${x}" cy="${y}" r="4" fill="${this.currentTheme.primary}"/>`;
      });
    }

    return svg;
  }

  addSvgBarChart(svg, data, options) {
    const padding = 60;
    const chartWidth = options.width - 2 * padding;
    const chartHeight = options.height - 2 * padding;

    const barWidth = chartWidth / data.length * 0.8;
    const barSpacing = chartWidth / data.length * 0.2;
    const maxValue = Math.max(...data.map(d => d[options.yAxis.field]));

    data.forEach((d, i) => {
      const x = padding + i * (barWidth + barSpacing);
      const barHeight = (d[options.yAxis.field] / maxValue) * chartHeight;
      const y = padding + chartHeight - barHeight;

      svg += `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="${this.currentTheme.primary}" rx="2"/>`;
      svg += `<text x="${x + barWidth/2}" y="${padding + chartHeight + 20}" text-anchor="middle" class="axis-label">${d[options.xAxis.field]}</text>`;
    });

    return svg;
  }

  addSvgPieChart(svg, data, options) {
    const centerX = options.width / 2;
    const centerY = options.height / 2 + 30;
    const radius = Math.min(options.width, options.height) / 3;
    const innerRadius = options.innerRadius;

    const total = data.reduce((sum, d) => sum + d[options.valueField], 0);
    let currentAngle = -Math.PI / 2;

    const colors = [
      this.currentTheme.primary,
      this.currentTheme.secondary,
      this.currentTheme.warning,
      this.currentTheme.danger,
      this.currentTheme.info
    ];

    data.forEach((d, i) => {
      const angle = (d[options.valueField] / total) * 2 * Math.PI;
      const largeArcFlag = angle > Math.PI ? 1 : 0;

      const x1 = centerX + Math.cos(currentAngle) * radius;
      const y1 = centerY + Math.sin(currentAngle) * radius;
      const x2 = centerX + Math.cos(currentAngle + angle) * radius;
      const y2 = centerY + Math.sin(currentAngle + angle) * radius;

      svg += `<path d="M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z"
               fill="${colors[i % colors.length]}" stroke="white" stroke-width="2"/>`;

      if (options.showLabels) {
        const labelAngle = currentAngle + angle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        const percentage = ((d[options.valueField] / total) * 100).toFixed(1);

        svg += `<text x="${labelX}" y="${labelY}" text-anchor="middle" class="axis-label" fill="white">${percentage}%</text>`;
      }

      currentAngle += angle;
    });

    return svg;
  }

  addSvgScatterPlot(svg, data, options) {
    const padding = 60;
    const chartWidth = options.width - 2 * padding;
    const chartHeight = options.height - 2 * padding;

    const xValues = data.map(d => d[options.xAxis.field]);
    const yValues = data.map(d => d[options.yAxis.field]);
    const xMin = Math.min(...xValues);
    const xMax = Math.max(...xValues);
    const yMin = Math.min(...yValues);
    const yMax = Math.max(...yValues);

    const xScale = chartWidth / (xMax - xMin);
    const yScale = chartHeight / (yMax - yMin);

    data.forEach(d => {
      const x = padding + (d[options.xAxis.field] - xMin) * xScale;
      const y = padding + chartHeight - (d[options.yAxis.field] - yMin) * yScale;

      svg += `<circle cx="${x}" cy="${y}" r="${options.pointSize}" fill="${this.currentTheme.primary}" opacity="${options.opacity}"/>`;
    });

    return svg;
  }

  addSvgHeatmap(svg, data, options) {
    const padding = 60;
    const chartWidth = options.width - 2 * padding;
    const chartHeight = options.height - 2 * padding;

    const xValues = [...new Set(data.map(d => d[options.xAxis.field]))];
    const yValues = [...new Set(data.map(d => d[options.yAxis.field]))];
    const values = data.map(d => d[options.valueField]);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const cellWidth = chartWidth / xValues.length;
    const cellHeight = chartHeight / yValues.length;

    xValues.forEach((xVal, i) => {
      yValues.forEach((yVal, j) => {
        const cellData = data.find(d => d[options.xAxis.field] === xVal && d[options.yAxis.field] === yVal);
        if (cellData) {
          const intensity = (cellData[options.valueField] - minValue) / (maxValue - minValue);
          const color = this.interpolateColor(this.currentTheme.primary, this.currentTheme.secondary, intensity);

          svg += `<rect x="${padding + i * cellWidth}" y="${padding + j * cellHeight}"
                          width="${cellWidth}" height="${cellHeight}"
                          fill="${color}" stroke="white" stroke-width="1"/>`;
        }
      });
    });

    return svg;
  }

  addSvgTimeline(svg, data, options) {
    const padding = 60;
    const chartWidth = options.width - 2 * padding;
    const chartHeight = options.height - 2 * padding;

    const timeValues = data.map(d => new Date(d[options.timeField]).getTime());
    const minTime = Math.min(...timeValues);
    const maxTime = Math.max(...timeValues);
    const timeRange = maxTime - minTime;

    const valueValues = data.map(d => d[options.valueField]);
    const minValue = Math.min(...valueValues);
    const maxValue = Math.max(...valueValues);

    const xScale = chartWidth / timeRange;
    const yScale = chartHeight / (maxValue - minValue);

    let pathData = '';
    data.forEach((d, i) => {
      const x = padding + (new Date(d[options.timeField]).getTime() - minTime) * xScale;
      const y = padding + chartHeight - (d[options.valueField] - minValue) * yScale;
      pathData += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    });

    svg += `<path d="${pathData}" stroke="${this.currentTheme.primary}" stroke-width="2" fill="none"/>`;

    if (options.showMarkers) {
      data.forEach(d => {
        const x = padding + (new Date(d[options.timeField]).getTime() - minTime) * xScale;
        const y = padding + chartHeight - (d[options.valueField] - minValue) * yScale;
        svg += `<circle cx="${x}" cy="${y}" r="4" fill="${this.currentTheme.primary}"/>`;
      });
    }

    return svg;
  }

  generatePngChart(chart) {
    console.log('PNG generation requires additional dependencies. Skipping for now.');
    return null;
  }

  getChartJsType(type) {
    const typeMap = {
      line: 'line',
      bar: 'bar',
      pie: 'pie',
      scatter: 'scatter',
      heatmap: 'bubble',
      timeline: 'line'
    };
    return typeMap[type] || 'line';
  }

  generateChartData(type, data, options) {
    switch (type) {
      case 'line':
      case 'scatter':
      case 'timeline':
        return {
          labels: data.map(d => d[options.xAxis.field]),
          datasets: [{
            label: options.yAxis.label,
            data: data.map(d => d[options.yAxis.field]),
            borderColor: this.currentTheme.primary,
            backgroundColor: this.currentTheme.primary + '20',
            tension: options.smoothLines ? 0.4 : 0
          }]
        };
      case 'bar':
        return {
          labels: data.map(d => d[options.xAxis.field]),
          datasets: [{
            label: options.yAxis.label,
            data: data.map(d => d[options.yAxis.field]),
            backgroundColor: this.currentTheme.primary
          }]
        };
      case 'pie':
        return {
          labels: data.map(d => d[options.labelField]),
          datasets: [{
            data: data.map(d => d[options.valueField]),
            backgroundColor: [
              this.currentTheme.primary,
              this.currentTheme.secondary,
              this.currentTheme.warning,
              this.currentTheme.danger,
              this.currentTheme.info
            ]
          }]
        };
      default:
        return { labels: [], datasets: [] };
    }
  }

  generateChartOptions(type, options) {
    const baseOptions = {
      responsive: this.options.responsive,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: options.title
        },
        legend: {
          display: options.showLegend
        }
      }
    };

    if (options.showGrid) {
      baseOptions.scales = {
        x: {
          display: true,
          title: {
            display: true,
            text: options.xAxis.label
          },
          grid: {
            display: true
          }
        },
        y: {
          display: true,
          title: {
            display: true,
            text: options.yAxis.label
          },
          grid: {
            display: true
          }
        }
      };
    }

    return JSON.stringify(baseOptions);
  }

  generateDataTable(data, options) {
    if (!data || data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const rows = data.map(row => headers.map(header => row[header]));

    return `
        <h2>Data Table</h2>
        <table class="data-table">
            <thead>
                <tr>
                    ${headers.map(header => `<th>${header}</th>`).join('')}
                </tr>
            </thead>
            <tbody>
                ${rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
            </tbody>
        </table>`;
  }

  interpolateColor(color1, color2, factor) {
    const c1 = this.hexToRgb(color1);
    const c2 = this.hexToRgb(color2);

    const r = Math.round(c1.r + (c2.r - c1.r) * factor);
    const g = Math.round(c1.g + (c2.g - c1.g) * factor);
    const b = Math.round(c1.b + (c2.b - c1.b) * factor);

    return `rgb(${r}, ${g}, ${b})`;
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  }

  createDashboard(config) {
    const dashboardId = config.id || `dashboard-${Date.now()}`;
    const dashboard = {
      id: dashboardId,
      title: config.title || 'Dashboard',
      layout: config.layout || 'grid',
      charts: config.charts || [],
      width: config.width || 1200,
      height: config.height || 800
    };

    return this.generateDashboard(dashboard);
  }

  generateDashboard(dashboard) {
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${dashboard.title}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: ${this.currentTheme.background};
            color: ${this.currentTheme.text};
        }
        .dashboard {
            max-width: ${dashboard.width}px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .dashboard-title {
            text-align: center;
            margin-bottom: 30px;
            font-size: 24px;
            font-weight: bold;
        }
        .chart-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 20px;
        }
        .chart-container {
            border: 1px solid ${this.currentTheme.grid};
            border-radius: 8px;
            padding: 15px;
            background: ${this.currentTheme.background};
        }
        .chart-title {
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 10px;
            text-align: center;
        }
        .chart-iframe {
            width: 100%;
            height: 400px;
            border: none;
            border-radius: 4px;
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <h1 class="dashboard-title">${dashboard.title}</h1>
        <div class="chart-grid">
            ${dashboard.charts.map(chart => `
                <div class="chart-container">
                    <div class="chart-title">${chart.title || 'Chart'}</div>
                    <iframe src="${chart.id}.html" class="chart-iframe"></iframe>
                </div>
            `).join('')}
        </div>
    </div>
</body>
</html>`;

    const filePath = join(this.options.outputDir, `${dashboard.id}.html`);
    writeFileSync(filePath, html);

    return filePath;
  }

  exportData(format = 'json') {
    const exportData = {
      metadata: {
        generatedAt: new Date().toISOString(),
        visualizer: 'WebKit CLI Data Visualizer',
        version: '1.0.0',
        options: this.options
      },
      charts: this.charts,
      themes: this.themes
    };

    switch (format) {
      case 'json':
        return JSON.stringify(exportData, null, 2);
      case 'csv':
        return this.exportToCsv(exportData);
      default:
        return exportData;
    }
  }

  exportToCsv(data) {
    let csv = 'Chart ID,Type,Title,Data Points,Created At\n';

    Object.values(data.charts).forEach(chart => {
      csv += `"${chart.id}","${chart.type}","${chart.options.title}",${chart.data.length},"${new Date().toISOString()}"\n`;
    });

    return csv;
  }

  getVisualization(id) {
    return this.charts[id];
  }

  getAllVisualizations() {
    return Object.values(this.charts);
  }

  clear() {
    this.charts = {};
    this.visualizations = [];
  }
}