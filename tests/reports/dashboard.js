import { promises as fs } from 'fs';
import path from 'path';

/**
 * Test Summary Dashboard for WebKit CLI Testing Framework
 * Generates interactive dashboard with real-time metrics and visualizations
 */
export class TestDashboard {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || './reports',
      port: options.port || 3000,
      autoRefresh: options.autoRefresh !== false,
      refreshInterval: options.refreshInterval || 5000,
      theme: options.theme || 'dark',
      includeCharts: options.includeCharts !== false,
      includeRealtime: options.includeRealtime !== false,
      ...options
    };

    this.data = {
      summary: {},
      sessions: [],
      results: [],
      categories: {},
      trends: {},
      metrics: {}
    };

    this.subscribers = [];
    this.isRunning = false;
  }

  /**
   * Initialize dashboard with test data
   * @param {Object} testData - Test data and results
   */
  async initialize(testData) {
    try {
      this.processTestData(testData);
      await this.generateDashboard();
      console.log('Dashboard initialized successfully');
    } catch (error) {
      console.error('Error initializing dashboard:', error);
      throw new Error(`Dashboard initialization failed: ${error.message}`);
    }
  }

  /**
   * Process test data for dashboard
   * @param {Object} testData - Raw test data
   */
  processTestData(testData) {
    const {
      summary = {},
      sessions = [],
      results = [],
      categories = {},
      trends = {},
      metrics = {}
    } = testData;

    this.data = {
      summary: {
        totalTests: summary.totalTests || 0,
        passedTests: summary.passedTests || 0,
        failedTests: summary.failedTests || 0,
        skippedTests: summary.skippedTests || 0,
        successRate: this.calculateSuccessRate(summary),
        executionTime: summary.executionTime || 0,
        lastUpdated: new Date().toISOString()
      },
      sessions: sessions.map(session => ({
        id: session.id,
        name: session.name,
        status: session.status,
        duration: session.duration || 0,
        testCount: session.tests?.length || 0,
        environment: session.environment,
        startTime: session.startTime,
        successRate: this.calculateSessionSuccessRate(session)
      })),
      results: results.map(result => ({
        id: result.id,
        name: result.name,
        status: result.status,
        duration: result.duration || 0,
        category: result.category || 'unknown',
        sessionId: result.sessionId,
        timestamp: result.endTime || result.startTime
      })),
      categories: Object.entries(categories).map(([name, data]) => ({
        name,
        total: data.total || 0,
        passed: data.passed || 0,
        failed: data.failed || 0,
        successRate: data.successRate || 0,
        avgDuration: data.averageExecutionTime || 0
      })),
      trends: {
        daily: this.processTrendData(trends.daily || []),
        weekly: this.processTrendData(trends.weekly || []),
        monthly: this.processTrendData(trends.monthly || [])
      },
      metrics: {
        performance: metrics.performance || {},
        reliability: metrics.reliability || {},
        efficiency: metrics.efficiency || {}
      }
    };
  }

  /**
   * Generate dashboard HTML file
   */
  async generateDashboard() {
    const dashboardHTML = await this.getDashboardTemplate();
    const outputPath = path.join(this.options.outputDir, 'dashboard.html');

    await fs.mkdir(this.options.outputDir, { recursive: true });
    await fs.writeFile(outputPath, dashboardHTML, 'utf-8');

    console.log(`Dashboard generated: ${outputPath}`);
    return outputPath;
  }

  /**
   * Get dashboard HTML template
   */
  async getDashboardTemplate() {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WebKit CLI Test Dashboard</title>
    <style>
        :root {
            --bg-primary: #0f172a;
            --bg-secondary: #1e293b;
            --bg-tertiary: #334155;
            --text-primary: #f1f5f9;
            --text-secondary: #94a3b8;
            --border-color: #334155;
            --success-color: #10b981;
            --error-color: #ef4444;
            --warning-color: #f59e0b;
            --info-color: #3b82f6;
            --primary-color: #6366f1;
            --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: var(--bg-primary);
            color: var(--text-primary);
            line-height: 1.6;
        }

        .dashboard {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            padding: 20px;
            background: var(--bg-secondary);
            border-radius: 12px;
            box-shadow: var(--shadow);
        }

        .header h1 {
            color: var(--primary-color);
            font-size: 2.5rem;
            margin-bottom: 10px;
        }

        .last-updated {
            color: var(--text-secondary);
            font-size: 0.9rem;
        }

        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .metric-card {
            background: var(--bg-secondary);
            padding: 20px;
            border-radius: 12px;
            text-align: center;
            box-shadow: var(--shadow);
            transition: transform 0.2s ease;
        }

        .metric-card:hover {
            transform: translateY(-2px);
        }

        .metric-value {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 5px;
        }

        .metric-label {
            color: var(--text-secondary);
            font-size: 0.9rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .success { color: var(--success-color); }
        .error { color: var(--error-color); }
        .warning { color: var(--warning-color); }
        .info { color: var(--info-color); }

        .progress-ring {
            width: 120px;
            height: 120px;
            margin: 0 auto 10px;
        }

        .progress-ring-circle {
            stroke-dasharray: 339.292;
            stroke-dashoffset: 339.292;
            transform: rotate(-90deg);
            transform-origin: 50% 50%;
            transition: stroke-dashoffset 0.5s ease;
        }

        .charts-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .chart-container {
            background: var(--bg-secondary);
            padding: 20px;
            border-radius: 12px;
            box-shadow: var(--shadow);
        }

        .chart-title {
            font-size: 1.2rem;
            margin-bottom: 15px;
            color: var(--text-primary);
        }

        .chart {
            height: 300px;
            position: relative;
        }

        .sessions-table {
            background: var(--bg-secondary);
            border-radius: 12px;
            box-shadow: var(--shadow);
            overflow: hidden;
            margin-bottom: 30px;
        }

        .table-header {
            padding: 20px;
            border-bottom: 1px solid var(--border-color);
        }

        .table-title {
            font-size: 1.2rem;
            margin: 0;
        }

        .table {
            width: 100%;
            border-collapse: collapse;
        }

        .table th,
        .table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid var(--border-color);
        }

        .table th {
            background: var(--bg-tertiary);
            font-weight: 600;
            color: var(--text-secondary);
        }

        .table tbody tr:hover {
            background: var(--bg-tertiary);
        }

        .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;
            text-transform: uppercase;
        }

        .status-running {
            background: rgba(59, 130, 246, 0.2);
            color: var(--info-color);
        }

        .status-completed {
            background: rgba(16, 185, 129, 0.2);
            color: var(--success-color);
        }

        .status-failed {
            background: rgba(239, 68, 68, 0.2);
            color: var(--error-color);
        }

        .refresh-indicator {
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--bg-secondary);
            padding: 10px 15px;
            border-radius: 8px;
            font-size: 0.9rem;
            color: var(--text-secondary);
            box-shadow: var(--shadow);
        }

        .loading {
            opacity: 0.7;
            pointer-events: none;
        }

        .pulse {
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }

        .mini-chart {
            height: 100px;
            margin-top: 10px;
        }

        .category-bars {
            display: flex;
            align-items: end;
            height: 200px;
            gap: 10px;
            margin-top: 20px;
        }

        .category-bar {
            flex: 1;
            background: var(--primary-color);
            border-radius: 4px 4px 0 0;
            position: relative;
            transition: all 0.3s ease;
        }

        .category-bar:hover {
            opacity: 0.8;
        }

        .category-label {
            position: absolute;
            bottom: -25px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 0.8rem;
            color: var(--text-secondary);
            white-space: nowrap;
        }

        .category-value {
            position: absolute;
            top: -25px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 0.8rem;
            font-weight: 600;
        }

        @media (max-width: 768px) {
            .metrics-grid {
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            }

            .charts-grid {
                grid-template-columns: 1fr;
            }

            .dashboard {
                padding: 10px;
            }
        }
    </style>
</head>
<body>
    <div class="dashboard">
        <div class="header">
            <h1>WebKit CLI Test Dashboard</h1>
            <p class="last-updated">Last updated: <span id="last-updated">--</span></p>
        </div>

        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-value success" id="total-tests">0</div>
                <div class="metric-label">Total Tests</div>
            </div>
            <div class="metric-card">
                <div class="metric-value success" id="passed-tests">0</div>
                <div class="metric-label">Passed</div>
            </div>
            <div class="metric-card">
                <div class="metric-value error" id="failed-tests">0</div>
                <div class="metric-label">Failed</div>
            </div>
            <div class="metric-card">
                <div class="metric-value warning" id="skipped-tests">0</div>
                <div class="metric-label">Skipped</div>
            </div>
            <div class="metric-card">
                <svg class="progress-ring" viewBox="0 0 120 120">
                    <circle class="progress-ring-circle" stroke="#e5e7eb" stroke-width="8" fill="transparent" r="54" cx="60" cy="60"/>
                    <circle class="progress-ring-circle" id="success-rate-ring" stroke="var(--success-color)" stroke-width="8" fill="transparent" r="54" cx="60" cy="60"/>
                </svg>
                <div class="metric-value success" id="success-rate">0%</div>
                <div class="metric-label">Success Rate</div>
            </div>
            <div class="metric-card">
                <div class="metric-value info" id="execution-time">0ms</div>
                <div class="metric-label">Execution Time</div>
            </div>
        </div>

        <div class="charts-grid">
            <div class="chart-container">
                <h3 class="chart-title">Test Categories</h3>
                <div class="category-bars" id="category-bars">
                    <!-- Category bars will be populated by JavaScript -->
                </div>
            </div>
            <div class="chart-container">
                <h3 class="chart-title">Success Rate Trend</h3>
                <div class="mini-chart" id="success-rate-chart">
                    <!-- Mini chart will be populated by JavaScript -->
                </div>
            </div>
        </div>

        <div class="sessions-table">
            <div class="table-header">
                <h3 class="table-title">Recent Test Sessions</h3>
            </div>
            <table class="table">
                <thead>
                    <tr>
                        <th>Session ID</th>
                        <th>Name</th>
                        <th>Status</th>
                        <th>Tests</th>
                        <th>Duration</th>
                        <th>Success Rate</th>
                    </tr>
                </thead>
                <tbody id="sessions-tbody">
                    <!-- Sessions will be populated by JavaScript -->
                </tbody>
            </table>
        </div>
    </div>

    <div class="refresh-indicator" id="refresh-indicator" style="display: none;">
        Refreshing data...
    </div>

    <script>
        // Dashboard data and functionality
        class TestDashboard {
            constructor() {
                this.data = ${JSON.stringify(this.data, null, 2)};
                this.autoRefresh = ${this.options.autoRefresh};
                this.refreshInterval = ${this.options.refreshInterval};
                this.init();
            }

            init() {
                this.updateDashboard();
                this.setupAutoRefresh();
            }

            updateDashboard() {
                this.updateMetrics();
                this.updateCategoryChart();
                this.updateSuccessRateChart();
                this.updateSessionsTable();
                this.updateLastUpdated();
                this.updateSuccessRateRing();
            }

            updateMetrics() {
                document.getElementById('total-tests').textContent = this.data.summary.totalTests;
                document.getElementById('passed-tests').textContent = this.data.summary.passedTests;
                document.getElementById('failed-tests').textContent = this.data.summary.failedTests;
                document.getElementById('skipped-tests').textContent = this.data.summary.skippedTests;
                document.getElementById('execution-time').textContent = this.data.summary.executionTime + 'ms';
                document.getElementById('success-rate').textContent = this.data.summary.successRate + '%';
            }

            updateSuccessRateRing() {
                const ring = document.getElementById('success-rate-ring');
                const circumference = 2 * Math.PI * 54;
                const offset = circumference - (this.data.summary.successRate / 100) * circumference;
                ring.style.strokeDashoffset = offset;
            }

            updateCategoryChart() {
                const container = document.getElementById('category-bars');
                container.innerHTML = '';

                const maxValue = Math.max(...this.data.categories.map(c => c.total));

                this.data.categories.forEach(category => {
                    const bar = document.createElement('div');
                    bar.className = 'category-bar';
                    bar.style.height = \`\${(category.total / maxValue) * 100}%\`;

                    const label = document.createElement('div');
                    label.className = 'category-label';
                    label.textContent = category.name;

                    const value = document.createElement('div');
                    value.className = 'category-value';
                    value.textContent = category.total;

                    bar.appendChild(label);
                    bar.appendChild(value);
                    container.appendChild(bar);
                });
            }

            updateSuccessRateChart() {
                const container = document.getElementById('success-rate-chart');
                const dailyData = this.data.trends.daily.slice(-7); // Last 7 days

                if (dailyData.length === 0) {
                    container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No trend data available</p>';
                    return;
                }

                const maxValue = 100;
                const chartHeight = 100;
                const barWidth = container.offsetWidth / dailyData.length;

                let chartHTML = '<div style="display: flex; align-items: end; height: 100%; gap: 2px;">';

                dailyData.forEach((day, index) => {
                    const barHeight = (day.successRate / maxValue) * chartHeight;
                    const color = day.successRate >= 80 ? 'var(--success-color)' :
                                day.successRate >= 60 ? 'var(--warning-color)' : 'var(--error-color)';

                    chartHTML += \`
                        <div style="flex: 1; background: \${color}; height: \${barHeight}%; border-radius: 2px; position: relative;">
                            <div style="position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 0.7rem; color: var(--text-secondary);">
                                \${Math.round(day.successRate)}%
                            </div>
                        </div>
                    \`;
                });

                chartHTML += '</div>';
                container.innerHTML = chartHTML;
            }

            updateSessionsTable() {
                const tbody = document.getElementById('sessions-tbody');
                tbody.innerHTML = '';

                const recentSessions = this.data.sessions.slice(-10); // Last 10 sessions

                recentSessions.forEach(session => {
                    const row = document.createElement('tr');
                    row.innerHTML = \`
                        <td>\${session.id.substring(0, 8)}</td>
                        <td>\${session.name}</td>
                        <td><span class="status-badge status-\${session.status}">\${session.status}</span></td>
                        <td>\${session.testCount}</td>
                        <td>\${session.duration}ms</td>
                        <td>\${session.successRate.toFixed(1)}%</td>
                    \`;
                    tbody.appendChild(row);
                });

                if (recentSessions.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No sessions available</td></tr>';
                }
            }

            updateLastUpdated() {
                const updated = new Date(this.data.summary.lastUpdated).toLocaleString();
                document.getElementById('last-updated').textContent = updated;
            }

            setupAutoRefresh() {
                if (!this.autoRefresh) return;

                setInterval(() => {
                    this.refreshData();
                }, this.refreshInterval);
            }

            async refreshData() {
                const indicator = document.getElementById('refresh-indicator');
                indicator.style.display = 'block';

                try {
                    // Simulate data refresh - in real implementation, this would fetch from API
                    // For now, we'll just update the timestamp
                    this.data.summary.lastUpdated = new Date().toISOString();
                    this.updateDashboard();
                } catch (error) {
                    console.error('Error refreshing data:', error);
                } finally {
                    indicator.style.display = 'none';
                }
            }
        }

        // Initialize dashboard when page loads
        document.addEventListener('DOMContentLoaded', function() {
            new TestDashboard();
        });
    </script>
</body>
</html>`;
  }

  /**
   * Calculate success rate
   */
  calculateSuccessRate(summary) {
    const total = summary.totalTests || 0;
    const passed = summary.passedTests || 0;
    return total > 0 ? Math.round((passed / total) * 100 * 100) / 100 : 0;
  }

  /**
   * Calculate session success rate
   */
  calculateSessionSuccessRate(session) {
    if (!session.results || session.results.length === 0) return 0;

    const passed = session.results.filter(r => r.status === 'passed').length;
    return Math.round((passed / session.results.length) * 100 * 100) / 100;
  }

  /**
   * Process trend data
   */
  processTrendData(trendData) {
    return trendData.map(item => ({
      date: item.date || item.period,
      totalTests: item.totalTests || 0,
      successRate: item.successRate || 0,
      timestamp: new Date(item.date || item.period).getTime()
    })).sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Start dashboard server
   */
  async startServer() {
    if (this.isRunning) {
      console.log('Dashboard server is already running');
      return;
    }

    try {
      const express = await import('express');
      const app = express.default();
      const path = require('path');

      // Serve static files
      app.use(express.static(this.options.outputDir));

      // API endpoints for real-time data
      app.get('/api/dashboard', (req, res) => {
        res.json(this.data);
      });

      app.get('/api/sessions', (req, res) => {
        res.json(this.data.sessions);
      });

      app.get('/api/metrics', (req, res) => {
        res.json(this.data.metrics);
      });

      // Start server
      const server = app.listen(this.options.port, () => {
        console.log(`Dashboard server running on port ${this.options.port}`);
        this.isRunning = true;
      });

      this.server = server;
    } catch (error) {
      console.error('Error starting dashboard server:', error);
      throw new Error(`Failed to start dashboard server: ${error.message}`);
    }
  }

  /**
   * Stop dashboard server
   */
  stopServer() {
    if (!this.isRunning) return;

    if (this.server) {
      this.server.close(() => {
        console.log('Dashboard server stopped');
        this.isRunning = false;
      });
    }
  }

  /**
   * Update dashboard data
   */
  async updateData(newData) {
    this.processTestData(newData);
    this.notifySubscribers(this.data);
  }

  /**
   * Subscribe to data updates
   */
  subscribe(callback) {
    this.subscribers.push(callback);
  }

  /**
   * Notify subscribers of data updates
   */
  notifySubscribers(data) {
    this.subscribers.forEach(callback => callback(data));
  }

  /**
   * Export dashboard data
   */
  exportData() {
    return {
      data: this.data,
      options: this.options,
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };
  }

  /**
   * Get dashboard statistics
   */
  getStats() {
    return {
      totalTests: this.data.summary.totalTests,
      totalSessions: this.data.sessions.length,
      successRate: this.data.summary.successRate,
      categoriesCount: this.data.categories.length,
      isRunning: this.isRunning,
      subscribersCount: this.subscribers.length,
      options: this.options
    };
  }
}

export default TestDashboard;