import { promises as fs } from 'fs';
import path from 'path';

/**
 * HTML Report Generator for WebKit CLI Testing Framework
 * Generates comprehensive HTML reports with visualizations and interactive elements
 */
export class HTMLReportGenerator {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || './reports',
      templateDir: options.templateDir || path.join(__dirname, 'templates'),
      includeCharts: options.includeCharts !== false,
      includeMetrics: options.includeMetrics !== false,
      includeDetails: options.includeDetails !== false,
      theme: options.theme || 'default',
      interactive: options.interactive !== false,
      ...options
    };

    this.charts = [];
    this.metrics = [];
    this.details = [];
  }

  /**
   * Generate comprehensive HTML report from test results
   * @param {Object} testData - Test data and results
   * @returns {Promise<string>} Path to generated HTML report
   */
  async generateReport(testData) {
    try {
      const reportData = this.processTestData(testData);
      const html = await this.renderHTML(reportData);
      const outputPath = await this.saveReport(html, reportData);

      // Generate additional assets
      if (this.options.includeCharts) {
        await this.generateCharts(reportData);
      }

      return outputPath;
    } catch (error) {
      console.error('Error generating HTML report:', error);
      throw new Error(`HTML report generation failed: ${error.message}`);
    }
  }

  /**
   * Process test data and prepare for HTML rendering
   * @param {Object} testData - Raw test data
   * @returns {Object} Processed report data
   */
  processTestData(testData) {
    const {
      summary = {},
      sessions = [],
      results = [],
      metadata = {},
      trends = {},
      categories = {}
    } = testData;

    // Calculate overall statistics
    const totalTests = summary.totalTests || 0;
    const passedTests = summary.passedTests || 0;
    const failedTests = summary.failedTests || 0;
    const skippedTests = summary.skippedTests || 0;
    const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

    // Process session data
    const sessionData = sessions.map(session => ({
      id: session.id,
      name: session.name,
      status: session.status,
      duration: session.duration || 0,
      startTime: session.startTime,
      endTime: session.endTime,
      testCount: session.tests?.length || 0,
      environment: session.environment,
      successRate: session.successRate || 0
    }));

    // Process results by category
    const categoryData = Object.entries(categories).map(([category, data]) => ({
      name: category,
      total: data.total || 0,
      passed: data.passed || 0,
      failed: data.failed || 0,
      skipped: data.skipped || 0,
      successRate: data.successRate || 0,
      avgDuration: data.averageExecutionTime || 0
    }));

    // Process trends
    const trendData = {
      daily: this.processTrendData(trends.daily || []),
      weekly: this.processTrendData(trends.weekly || []),
      monthly: this.processTrendData(trends.monthly || [])
    };

    return {
      metadata: {
        ...metadata,
        generatedAt: new Date().toISOString(),
        reportVersion: '1.0.0',
        framework: 'WebKit CLI Testing Framework'
      },
      summary: {
        totalTests,
        passedTests,
        failedTests,
        skippedTests,
        successRate: Math.round(successRate * 100) / 100,
        executionTime: summary.executionTime || 0,
        totalSessions: sessionData.length,
        activeSessions: sessionData.filter(s => s.status === 'running').length
      },
      sessions: sessionData,
      categories: categoryData,
      trends: trendData,
      details: {
        failedResults: results.filter(r => r.status === 'failed'),
        passedResults: results.filter(r => r.status === 'passed'),
        skippedResults: results.filter(r => r.status === 'skipped')
      }
    };
  }

  /**
   * Process trend data for visualization
   * @param {Array} trendData - Raw trend data
   * @returns {Array} Processed trend data
   */
  processTrendData(trendData) {
    return trendData.map(item => ({
      date: item.date || item.period,
      totalTests: item.totalTests || 0,
      successRate: item.successRate || 0,
      executionTime: item.executionTime || 0,
      timestamp: new Date(item.date || item.period).getTime()
    })).sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * Render HTML content from processed data
   * @param {Object} reportData - Processed report data
   * @returns {Promise<string>} HTML content
   */
  async renderHTML(reportData) {
    const template = await this.getHTMLTemplate();

    return template
      .replace('{{METADATA}}', JSON.stringify(reportData.metadata))
      .replace('{{SUMMARY}}', JSON.stringify(reportData.summary))
      .replace('{{SESSIONS}}', JSON.stringify(reportData.sessions))
      .replace('{{CATEGORIES}}', JSON.stringify(reportData.categories))
      .replace('{{TRENDS}}', JSON.stringify(reportData.trends))
      .replace('{{DETAILS}}', JSON.stringify(reportData.details))
      .replace('{{THEME}}', this.options.theme)
      .replace('{{INTERACTIVE}}', this.options.interactive ? 'true' : 'false')
      .replace('{{GENERATED_AT}}', new Date().toLocaleString())
      .replace('{{INCLUDE_CHARTS}}', this.options.includeCharts ? 'true' : 'false');
  }

  /**
   * Get HTML template for report
   * @returns {Promise<string>} HTML template
   */
  async getHTMLTemplate() {
    const defaultTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WebKit CLI Test Report</title>
    <style>
        :root {
            --primary-color: #2563eb;
            --success-color: #10b981;
            --error-color: #ef4444;
            --warning-color: #f59e0b;
            --info-color: #3b82f6;
            --bg-primary: #ffffff;
            --bg-secondary: #f3f4f6;
            --text-primary: #111827;
            --text-secondary: #6b7280;
            --border-color: #e5e7eb;
            --shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            background-color: var(--bg-secondary);
            color: var(--text-primary);
            line-height: 1.6;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }

        header {
            background: var(--bg-primary);
            padding: 30px 0;
            box-shadow: var(--shadow);
            margin-bottom: 30px;
        }

        h1 {
            color: var(--primary-color);
            margin: 0;
            font-size: 2.5rem;
            font-weight: 700;
        }

        .subtitle {
            color: var(--text-secondary);
            margin: 10px 0 0 0;
            font-size: 1.1rem;
        }

        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .summary-card {
            background: var(--bg-primary);
            padding: 24px;
            border-radius: 12px;
            box-shadow: var(--shadow);
            text-align: center;
        }

        .summary-card h3 {
            margin: 0 0 10px 0;
            color: var(--text-secondary);
            font-size: 0.9rem;
            font-weight: 500;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .summary-value {
            font-size: 2.5rem;
            font-weight: 700;
            margin: 0;
        }

        .success { color: var(--success-color); }
        .error { color: var(--error-color); }
        .warning { color: var(--warning-color); }
        .info { color: var(--info-color); }

        .section {
            background: var(--bg-primary);
            margin-bottom: 30px;
            border-radius: 12px;
            box-shadow: var(--shadow);
            overflow: hidden;
        }

        .section-header {
            background: var(--bg-secondary);
            padding: 20px;
            border-bottom: 1px solid var(--border-color);
        }

        .section-title {
            margin: 0;
            font-size: 1.5rem;
            font-weight: 600;
        }

        .section-content {
            padding: 20px;
        }

        .table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        .table th,
        .table td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid var(--border-color);
        }

        .table th {
            background: var(--bg-secondary);
            font-weight: 600;
            color: var(--text-secondary);
        }

        .table tr:hover {
            background: var(--bg-secondary);
        }

        .status-badge {
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.85rem;
            font-weight: 500;
            text-transform: uppercase;
        }

        .status-passed {
            background: #d1fae5;
            color: #065f46;
        }

        .status-failed {
            background: #fee2e2;
            color: #991b1b;
        }

        .status-skipped {
            background: #fef3c7;
            color: #92400e;
        }

        .chart-container {
            margin: 20px 0;
            height: 400px;
        }

        .progress-bar {
            background: var(--bg-secondary);
            height: 8px;
            border-radius: 4px;
            overflow: hidden;
        }

        .progress-fill {
            height: 100%;
            background: var(--success-color);
            transition: width 0.3s ease;
        }

        .metadata {
            background: var(--bg-secondary);
            padding: 15px;
            border-radius: 8px;
            font-size: 0.9rem;
            color: var(--text-secondary);
        }

        .footer {
            text-align: center;
            padding: 20px;
            color: var(--text-secondary);
            font-size: 0.9rem;
        }

        @media (max-width: 768px) {
            .summary-grid {
                grid-template-columns: 1fr;
            }

            .container {
                padding: 10px;
            }
        }
    </style>
    {{INCLUDE_CHARTS_JS}}
</head>
<body>
    <header>
        <div class="container">
            <h1>WebKit CLI Test Report</h1>
            <p class="subtitle">Generated on {{GENERATED_AT}}</p>
        </div>
    </header>

    <div class="container">
        <div class="metadata">
            <strong>Framework:</strong> {{METADATA.framework}} |
            <strong>Version:</strong> {{METADATA.reportVersion}} |
            <strong>Environment:</strong> {{METADATA.environment}}
        </div>

        <div class="summary-grid">
            <div class="summary-card">
                <h3>Total Tests</h3>
                <p class="summary-value">{{SUMMARY.totalTests}}</p>
            </div>
            <div class="summary-card">
                <h3>Passed</h3>
                <p class="summary-value success">{{SUMMARY.passedTests}}</p>
            </div>
            <div class="summary-card">
                <h3>Failed</h3>
                <p class="summary-value error">{{SUMMARY.failedTests}}</p>
            </div>
            <div class="summary-card">
                <h3>Success Rate</h3>
                <p class="summary-value">{{SUMMARY.successRate}}%</p>
            </div>
            <div class="summary-card">
                <h3>Execution Time</h3>
                <p class="summary-value">{{SUMMARY.executionTime}}ms</p>
            </div>
            <div class="summary-card">
                <h3>Test Sessions</h3>
                <p class="summary-value">{{SUMMARY.totalSessions}}</p>
            </div>
        </div>

        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Success Rate Progress</h2>
            </div>
            <div class="section-content">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: {{SUMMARY.successRate}}%"></div>
                </div>
                <p style="margin-top: 10px; color: var(--text-secondary);">
                    {{SUMMARY.successRate}}% of tests passed successfully
                </p>
            </div>
        </div>

        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Test Categories</h2>
            </div>
            <div class="section-content">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Total</th>
                            <th>Passed</th>
                            <th>Failed</th>
                            <th>Skipped</th>
                            <th>Success Rate</th>
                            <th>Avg Duration</th>
                        </tr>
                    </thead>
                    <tbody id="categories-tbody">
                        <!-- Categories will be populated by JavaScript -->
                    </tbody>
                </table>
            </div>
        </div>

        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Test Sessions</h2>
            </div>
            <div class="section-content">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Session ID</th>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Test Count</th>
                            <th>Duration</th>
                            <th>Success Rate</th>
                            <th>Environment</th>
                        </tr>
                    </thead>
                    <tbody id="sessions-tbody">
                        <!-- Sessions will be populated by JavaScript -->
                    </tbody>
                </table>
            </div>
        </div>

        {{INCLUDE_CHARTS}}

        <div class="section">
            <div class="section-header">
                <h2 class="section-title">Failed Tests</h2>
            </div>
            <div class="section-content" id="failed-tests">
                <!-- Failed tests will be populated by JavaScript -->
            </div>
        </div>
    </div>

    <div class="footer">
        <p>Generated by WebKit CLI Testing Framework | {{GENERATED_AT}}</p>
    </div>

    <script>
        // Initialize report data
        const reportData = {
            summary: {{SUMMARY}},
            sessions: {{SESSIONS}},
            categories: {{CATEGORIES}},
            trends: {{TRENDS}},
            details: {{DETAILS}}
        };

        // Populate categories table
        function populateCategories() {
            const tbody = document.getElementById('categories-tbody');
            tbody.innerHTML = '';

            reportData.categories.forEach(category => {
                const row = document.createElement('tr');
                row.innerHTML = \`
                    <td>\${category.name}</td>
                    <td>\${category.total}</td>
                    <td class="success">\${category.passed}</td>
                    <td class="error">\${category.failed}</td>
                    <td class="warning">\${category.skipped}</td>
                    <td>\${category.successRate.toFixed(1)}%</td>
                    <td>\${category.avgDuration}ms</td>
                \`;
                tbody.appendChild(row);
            });
        }

        // Populate sessions table
        function populateSessions() {
            const tbody = document.getElementById('sessions-tbody');
            tbody.innerHTML = '';

            reportData.sessions.forEach(session => {
                const row = document.createElement('tr');
                row.innerHTML = \`
                    <td>\${session.id.substring(0, 8)}</td>
                    <td>\${session.name}</td>
                    <td><span class="status-badge status-\${session.status}">\${session.status}</span></td>
                    <td>\${session.testCount}</td>
                    <td>\${session.duration}ms</td>
                    <td>\${session.successRate.toFixed(1)}%</td>
                    <td>\${session.environment}</td>
                \`;
                tbody.appendChild(row);
            });
        }

        // Populate failed tests
        function populateFailedTests() {
            const container = document.getElementById('failed-tests');
            container.innerHTML = '';

            if (reportData.details.failedResults.length === 0) {
                container.innerHTML = '<p style="color: var(--success-color); font-weight: 500;">No failed tests!</p>';
                return;
            }

            reportData.details.failedResults.forEach(test => {
                const testDiv = document.createElement('div');
                testDiv.style.marginBottom = '15px';
                testDiv.style.padding = '15px';
                testDiv.style.background = 'var(--bg-secondary)';
                testDiv.style.borderRadius = '8px';
                testDiv.innerHTML = \`
                    <h4 style="margin: 0 0 10px 0; color: var(--error-color);">\${test.name}</h4>
                    <p style="margin: 0; color: var(--text-secondary);"><strong>Error:</strong> \${test.error || 'Unknown error'}</p>
                    <p style="margin: 5px 0 0 0; color: var(--text-secondary);"><strong>Duration:</strong> \${test.duration || 0}ms</p>
                    <p style="margin: 5px 0 0 0; color: var(--text-secondary);"><strong>Session:</strong> \${test.sessionId}</p>
                \`;
                container.appendChild(testDiv);
            });
        }

        // Initialize report
        document.addEventListener('DOMContentLoaded', function() {
            populateCategories();
            populateSessions();
            populateFailedTests();

            // Initialize charts if enabled
            {{INCLUDE_CHARTS_INIT}}
        });
    </script>
</body>
</html>`;

    return defaultTemplate;
  }

  /**
   * Save HTML report to file
   * @param {string} html - HTML content
   * @param {Object} reportData - Report data
   * @returns {Promise<string>} Path to saved file
   */
  async saveReport(html, reportData) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `test-report-${timestamp}.html`;
    const outputPath = path.join(this.options.outputDir, filename);

    await fs.mkdir(this.options.outputDir, { recursive: true });
    await fs.writeFile(outputPath, html, 'utf-8');

    console.log(`HTML report saved to: ${outputPath}`);
    return outputPath;
  }

  /**
   * Generate charts and visualizations
   * @param {Object} reportData - Report data
   */
  async generateCharts(reportData) {
    if (!this.options.includeCharts) return;

    // This would integrate with a charting library like Chart.js
    // For now, we'll generate data files that can be used by client-side charts
    const chartsData = {
      trends: reportData.trends,
      categories: reportData.categories,
      summary: reportData.summary
    };

    const chartsPath = path.join(this.options.outputDir, 'charts-data.json');
    await fs.writeFile(chartsPath, JSON.stringify(chartsData, null, 2));
  }

  /**
   * Clean up old reports
   * @param {number} keepCount - Number of reports to keep
   */
  async cleanupOldReports(keepCount = 10) {
    try {
      const files = await fs.readdir(this.options.outputDir);
      const htmlFiles = files
        .filter(file => file.startsWith('test-report-') && file.endsWith('.html'))
        .map(file => ({
          name: file,
          path: path.join(this.options.outputDir, file),
          stats: fs.stat(path.join(this.options.outputDir, file))
        }))
        .sort((a, b) => b.stats.mtime - a.stats.mtime);

      // Delete old reports
      const filesToDelete = htmlFiles.slice(keepCount);
      for (const file of filesToDelete) {
        await fs.unlink(file.path);
        console.log(`Deleted old report: ${file.name}`);
      }
    } catch (error) {
      console.warn('Error cleaning up old reports:', error);
    }
  }

  /**
   * Get report statistics
   * @returns {Object} Report generation statistics
   */
  getStats() {
    return {
      chartsGenerated: this.charts.length,
      metricsCollected: this.metrics.length,
      detailsIncluded: this.details.length,
      options: this.options
    };
  }
}

export default HTMLReportGenerator;