/**
 * Test Report Model
 * Generates comprehensive test execution reports in various formats
 */

export class TestReportModel {
    constructor(config = {}) {
        this.id = config.id || `report-${Date.now()}`;
        this.name = config.name || 'Test Report';
        this.description = config.description || '';

        // Report configuration
        this.configuration = {
            format: config.format || 'html', // html, json, xml, text, markdown
            includeCharts: config.includeCharts ?? true,
            includeDetails: config.includeDetails ?? true,
            includeSummary: config.includeSummary ?? true,
            includeLogs: config.includeLogs ?? true,
            includeMetrics: config.includeMetrics ?? true,
            includeCoverage: config.includeCoverage ?? true,
            outputPath: config.outputPath || './reports',
            template: config.template || 'default',
            theme: config.theme || 'light',
            ...config.configuration
        };

        // Report data
        this.data = {
            execution: config.execution || null,
            testResults: config.testResults || [],
            metrics: config.metrics || null,
            coverage: config.coverage || null,
            logs: config.logs || [],
            systemInfo: this.getSystemInfo(),
            timestamp: new Date()
        };

        // Report sections
        this.sections = {
            summary: config.includeSummary ?? true,
            overview: config.includeOverview ?? true,
            testResults: config.includeTestResults ?? true,
            performance: config.includePerformance ?? true,
            coverage: config.includeCoverage ?? true,
            logs: config.includeLogs ?? true,
            recommendations: config.includeRecommendations ?? true,
            appendices: config.includeAppendices ?? true
        };

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            generatedAt: new Date(),
            version: '1.0.0',
            tags: config.tags || [],
            ...config.metadata
        };
    }

    // Get system information
    getSystemInfo() {
        return {
            platform: process.platform,
            arch: process.arch,
            nodeVersion: process.version,
            memoryUsage: process.memoryUsage(),
            cpuUsage: process.cpuUsage(),
            uptime: process.uptime(),
            pid: process.pid,
            cwd: process.cwd(),
            env: {
                NODE_ENV: process.env.NODE_ENV,
                PATH: process.env.PATH
            }
        };
    }

    // Generate report
    async generate() {
        const report = {
            id: this.id,
            name: this.name,
            description: this.description,
            metadata: this.metadata,
            generatedAt: new Date(),
            configuration: this.configuration,
            ...this.generateReportContent()
        };

        switch (this.configuration.format) {
            case 'html':
                return this.generateHTMLReport(report);
            case 'json':
                return this.generateJSONReport(report);
            case 'xml':
                return this.generateXMLReport(report);
            case 'text':
                return this.generateTextReport(report);
            case 'markdown':
                return this.generateMarkdownReport(report);
            default:
                throw new Error(`Unsupported report format: ${this.configuration.format}`);
        }
    }

    // Generate report content
    generateReportContent() {
        const content = {};

        if (this.sections.summary) {
            content.summary = this.generateSummary();
        }

        if (this.sections.overview) {
            content.overview = this.generateOverview();
        }

        if (this.sections.testResults) {
            content.testResults = this.generateTestResults();
        }

        if (this.sections.performance && this.data.metrics) {
            content.performance = this.generatePerformanceSection();
        }

        if (this.sections.coverage && this.data.coverage) {
            content.coverage = this.generateCoverageSection();
        }

        if (this.sections.logs && this.data.logs.length > 0) {
            content.logs = this.generateLogsSection();
        }

        if (this.sections.recommendations) {
            content.recommendations = this.generateRecommendations();
        }

        if (this.sections.appendices) {
            content.appendices = this.generateAppendices();
        }

        return content;
    }

    // Generate summary section
    generateSummary() {
        const results = this.data.testResults;
        const total = results.length;
        const passed = results.filter(r => r.status === 'PASSED').length;
        const failed = results.filter(r => r.status === 'FAILED').length;
        const skipped = results.filter(r => r.status === 'SKIPPED').length;
        const successRate = total > 0 ? (passed / total) * 100 : 0;

        const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
        const averageDuration = total > 0 ? totalDuration / total : 0;

        return {
            totalTests: total,
            passedTests: passed,
            failedTests: failed,
            skippedTests: skipped,
            successRate,
            totalDuration,
            averageDuration,
            executionTime: this.data.execution?.duration || 0,
            timestamp: this.data.timestamp
        };
    }

    // Generate overview section
    generateOverview() {
        return {
            execution: {
                id: this.data.execution?.id,
                name: this.data.execution?.name,
                type: this.data.execution?.type,
                status: this.data.execution?.state?.status,
                startTime: this.data.execution?.state?.startTime,
                endTime: this.data.execution?.state?.endTime,
                duration: this.data.execution?.state?.duration
            },
            system: this.data.systemInfo,
            configuration: this.configuration
        };
    }

    // Generate test results section
    generateTestResults() {
        const results = this.data.testResults;

        return {
            summary: {
                total: results.length,
                passed: results.filter(r => r.status === 'PASSED').length,
                failed: results.filter(r => r.status === 'FAILED').length,
                skipped: results.filter(r => r.status === 'SKIPPED').length,
                successRate: results.length > 0 ?
                    (results.filter(r => r.status === 'PASSED').length / results.length) * 100 : 0
            },
            byCategory: this.groupResultsByCategory(results),
            byPriority: this.groupResultsByPriority(results),
            byStatus: this.groupResultsByStatus(results),
            detailedResults: this.configuration.includeDetails ? results : undefined,
            failedTests: results.filter(r => r.status === 'FAILED'),
            slowestTests: results
                .sort((a, b) => b.duration - a.duration)
                .slice(0, 10),
            fastestTests: results
                .sort((a, b) => a.duration - b.duration)
                .slice(0, 10)
        };
    }

    // Group results by category
    groupResultsByCategory(results) {
        const grouped = {};
        results.forEach(result => {
            const category = result.category || 'UNKNOWN';
            if (!grouped[category]) {
                grouped[category] = {
                    total: 0,
                    passed: 0,
                    failed: 0,
                    skipped: 0
                };
            }
            grouped[category].total++;
            grouped[category][result.status.toLowerCase()]++;
        });
        return grouped;
    }

    // Group results by priority
    groupResultsByPriority(results) {
        const grouped = {};
        results.forEach(result => {
            const priority = result.priority || 'MEDIUM';
            if (!grouped[priority]) {
                grouped[priority] = {
                    total: 0,
                    passed: 0,
                    failed: 0,
                    skipped: 0
                };
            }
            grouped[priority].total++;
            grouped[priority][result.status.toLowerCase()]++;
        });
        return grouped;
    }

    // Group results by status
    groupResultsByStatus(results) {
        const grouped = {};
        results.forEach(result => {
            const status = result.status;
            if (!grouped[status]) {
                grouped[status] = [];
            }
            grouped[status].push(result);
        });
        return grouped;
    }

    // Generate performance section
    generatePerformanceSection() {
        const metrics = this.data.metrics;

        return {
            summary: {
                totalMemory: metrics.data?.aggregates?.memoryUsage?.peak || 0,
                averageMemory: metrics.data?.aggregates?.memoryUsage?.average || 0,
                averageCpu: metrics.data?.aggregates?.cpuUsage?.average || 0,
                totalDuration: metrics.data?.aggregates?.totalDuration || 0,
                averageDuration: metrics.data?.aggregates?.averageDuration || 0
            },
            trends: metrics.getTrends ? metrics.getTrends() : null,
            health: metrics.calculateHealthScore ? metrics.calculateHealthScore() : null,
            memoryUsage: metrics.data?.system?.map(s => ({
                timestamp: s.timestamp,
                heapUsed: s.memory.heapUsed,
                rss: s.memory.rss
            })) || [],
            cpuUsage: metrics.data?.system?.map(s => ({
                timestamp: s.timestamp,
                cpu: metrics.calculateCpuPercentage ? metrics.calculateCpuPercentage(s.cpu) : 0
            })) || []
        };
    }

    // Generate coverage section
    generateCoverageSection() {
        const coverage = this.data.coverage;

        if (!coverage) {
            return { enabled: false };
        }

        return {
            enabled: true,
            summary: {
                statements: coverage.statements || 0,
                branches: coverage.branches || 0,
                functions: coverage.functions || 0,
                lines: coverage.lines || 0,
                total: coverage.total || 0
            },
            thresholds: coverage.thresholds || {},
            files: coverage.files || [],
            details: this.configuration.includeDetails ? coverage : undefined
        };
    }

    // Generate logs section
    generateLogsSection() {
        const logs = this.data.logs;

        return {
            totalLogs: logs.length,
            logLevels: this.groupLogsByLevel(logs),
            recentLogs: logs.slice(-50), // Last 50 logs
            errorLogs: logs.filter(log => log.level === 'error'),
            warningLogs: logs.filter(log => log.level === 'warn'),
            infoLogs: logs.filter(log => log.level === 'info')
        };
    }

    // Group logs by level
    groupLogsByLevel(logs) {
        const grouped = {};
        logs.forEach(log => {
            const level = log.level || 'info';
            if (!grouped[level]) {
                grouped[level] = 0;
            }
            grouped[level]++;
        });
        return grouped;
    }

    // Generate recommendations section
    generateRecommendations() {
        const recommendations = [];

        // Test success rate recommendations
        const successRate = this.data.testResults.length > 0 ?
            (this.data.testResults.filter(r => r.status === 'PASSED').length / this.data.testResults.length) * 100 : 0;

        if (successRate < 80) {
            recommendations.push({
                type: 'test_quality',
                priority: 'high',
                title: 'Improve Test Success Rate',
                description: `Current success rate is ${successRate.toFixed(1)}%. Aim for at least 80%.`,
                action: 'Review and fix failing tests'
            });
        }

        // Performance recommendations
        if (this.data.metrics) {
            const avgDuration = this.data.metrics.data?.aggregates?.averageDuration || 0;
            if (avgDuration > 30000) { // 30 seconds
                recommendations.push({
                    type: 'performance',
                    priority: 'medium',
                    title: 'Optimize Test Performance',
                    description: `Average test duration is ${avgDuration}ms. Consider optimizing slow tests.`,
                    action: 'Profile and optimize slow-running tests'
                });
            }
        }

        // Coverage recommendations
        if (this.data.coverage) {
            const coverage = this.data.coverage;
            if (coverage.statements < 80) {
                recommendations.push({
                    type: 'coverage',
                    priority: 'medium',
                    title: 'Improve Test Coverage',
                    description: `Statement coverage is ${coverage.statements}%. Aim for at least 80%.`,
                    action: 'Add tests for uncovered code paths'
                });
            }
        }

        return recommendations;
    }

    // Generate appendices section
    generateAppendices() {
        return {
            systemInformation: this.data.systemInfo,
            executionConfiguration: this.data.execution?.configuration || {},
            environmentVariables: process.env,
            testExecutionOrder: this.data.testResults.map((result, index) => ({
                order: index + 1,
                testId: result.testId,
                testName: result.testName,
                duration: result.duration,
                status: result.status
            }))
        };
    }

    // Generate HTML report
    generateHTMLReport(report) {
        const template = this.getHTMLTemplate();
        const content = this.populateHTMLTemplate(template, report);

        return {
            format: 'html',
            content,
            filename: `${this.name.replace(/\s+/g, '_')}_${Date.now()}.html`
        };
    }

    // Get HTML template
    getHTMLTemplate() {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{name}} - Test Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 30px; }
        .title { color: #007bff; margin: 0; }
        .subtitle { color: #666; margin: 10px 0 0 0; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .summary-card { background-color: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; }
        .summary-value { font-size: 2em; font-weight: bold; color: #007bff; }
        .summary-label { color: #666; margin-top: 5px; }
        .section { margin-bottom: 30px; }
        .section-title { color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px; margin-bottom: 20px; }
        .test-result { padding: 10px; margin: 5px 0; border-radius: 4px; }
        .test-passed { background-color: #d4edda; color: #155724; }
        .test-failed { background-color: #f8d7da; color: #721c24; }
        .test-skipped { background-color: #fff3cd; color: #856404; }
        .recommendation { background-color: #e9ecef; padding: 15px; margin: 10px 0; border-radius: 4px; border-left: 4px solid #007bff; }
        .footer { text-align: center; color: #666; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 class="title">{{name}}</h1>
            <p class="subtitle">{{description}}</p>
            <p>Generated on {{generatedAt}}</p>
        </div>

        {{#if summary}}
        <div class="section">
            <h2 class="section-title">Summary</h2>
            <div class="summary">
                <div class="summary-card">
                    <div class="summary-value">{{summary.totalTests}}</div>
                    <div class="summary-label">Total Tests</div>
                </div>
                <div class="summary-card">
                    <div class="summary-value">{{summary.passedTests}}</div>
                    <div class="summary-label">Passed</div>
                </div>
                <div class="summary-card">
                    <div class="summary-value">{{summary.failedTests}}</div>
                    <div class="summary-label">Failed</div>
                </div>
                <div class="summary-card">
                    <div class="summary-value">{{summary.successRate}}%</div>
                    <div class="summary-label">Success Rate</div>
                </div>
            </div>
        </div>
        {{/if}}

        {{#if testResults}}
        <div class="section">
            <h2 class="section-title">Test Results</h2>
            {{#each testResults.detailedResults}}
            <div class="test-result test-{{toLowerCase status}}">
                <strong>{{testName}}</strong> ({{status}}) - {{duration}}ms
                {{#if error}}
                <div style="margin-top: 5px; font-size: 0.9em;">
                    <strong>Error:</strong> {{error}}
                </div>
                {{/if}}
            </div>
            {{/each}}
        </div>
        {{/if}}

        {{#if recommendations}}
        <div class="section">
            <h2 class="section-title">Recommendations</h2>
            {{#each recommendations}}
            <div class="recommendation">
                <h4>{{title}}</h4>
                <p>{{description}}</p>
                <p><strong>Action:</strong> {{action}}</p>
            </div>
            {{/each}}
        </div>
        {{/if}}

        <div class="footer">
            <p>Report generated by WebKit CLI Test Framework</p>
            <p>Generated on {{generatedAt}}</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    // Populate HTML template
    populateHTMLTemplate(template, data) {
        return template
            .replace(/{{name}}/g, data.name)
            .replace(/{{description}}/g, data.description)
            .replace(/{{generatedAt}}/g, data.generatedAt)
            .replace(/{{summary.totalTests}}/g, data.content.summary.totalTests)
            .replace(/{{summary.passedTests}}/g, data.content.summary.passedTests)
            .replace(/{{summary.failedTests}}/g, data.content.summary.failedTests)
            .replace(/{{summary.successRate}}/g, data.content.summary.successRate.toFixed(1));
    }

    // Generate JSON report
    generateJSONReport(report) {
        return {
            format: 'json',
            content: JSON.stringify(report, null, 2),
            filename: `${this.name.replace(/\s+/g, '_')}_${Date.now()}.json`
        };
    }

    // Generate XML report
    generateXMLReport(report) {
        const xml = this.convertToXML(report);
        return {
            format: 'xml',
            content: xml,
            filename: `${this.name.replace(/\s+/g, '_')}_${Date.now()}.xml`
        };
    }

    // Convert object to XML
    convertToXML(obj, indent = 0) {
        const spaces = '  '.repeat(indent);
        let xml = '';

        for (const [key, value] of Object.entries(obj)) {
            if (value === null || value === undefined) continue;

            if (typeof value === 'object' && !Array.isArray(value)) {
                xml += `${spaces}<${key}>\n`;
                xml += this.convertToXML(value, indent + 1);
                xml += `${spaces}</${key}>\n`;
            } else if (Array.isArray(value)) {
                xml += `${spaces}<${key}>\n`;
                value.forEach(item => {
                    xml += `${spaces}  <item>\n`;
                    xml += this.convertToXML(item, indent + 2);
                    xml += `${spaces}  </item>\n`;
                });
                xml += `${spaces}</${key}>\n`;
            } else {
                xml += `${spaces}<${key}>${value}</${key}>\n`;
            }
        }

        return xml;
    }

    // Generate text report
    generateTextReport(report) {
        let content = `Test Report: ${report.name}\n`;
        content += `Generated: ${report.generatedAt}\n`;
        content += `${'='.repeat(50)}\n\n`;

        if (report.content.summary) {
            content += `SUMMARY\n`;
            content += `${'-'.repeat(20)}\n`;
            content += `Total Tests: ${report.content.summary.totalTests}\n`;
            content += `Passed: ${report.content.summary.passedTests}\n`;
            content += `Failed: ${report.content.summary.failedTests}\n`;
            content += `Skipped: ${report.content.summary.skippedTests}\n`;
            content += `Success Rate: ${report.content.summary.successRate.toFixed(1)}%\n`;
            content += `Total Duration: ${report.content.summary.totalDuration}ms\n\n`;
        }

        if (report.content.recommendations) {
            content += `RECOMMENDATIONS\n`;
            content += `${'-'.repeat(20)}\n`;
            report.content.recommendations.forEach(rec => {
                content += `• ${rec.title}: ${rec.description}\n`;
                content += `  Action: ${rec.action}\n\n`;
            });
        }

        return {
            format: 'text',
            content,
            filename: `${this.name.replace(/\s+/g, '_')}_${Date.now()}.txt`
        };
    }

    // Generate markdown report
    generateMarkdownReport(report) {
        let content = `# ${report.name}\n\n`;
        content += `**Generated:** ${report.generatedAt}\n\n`;
        content += `---\n\n`;

        if (report.content.summary) {
            content += `## Summary\n\n`;
            content += `- **Total Tests:** ${report.content.summary.totalTests}\n`;
            content += `- **Passed:** ${report.content.summary.passedTests}\n`;
            content += `- **Failed:** ${report.content.summary.failedTests}\n`;
            content += `- **Skipped:** ${report.content.summary.skippedTests}\n`;
            content += `- **Success Rate:** ${report.content.summary.successRate.toFixed(1)}%\n`;
            content += `- **Total Duration:** ${report.content.summary.totalDuration}ms\n\n`;
        }

        if (report.content.recommendations) {
            content += `## Recommendations\n\n`;
            report.content.recommendations.forEach(rec => {
                content += `### ${rec.title}\n\n`;
                content += `${rec.description}\n\n`;
                content += `**Action:** ${rec.action}\n\n`;
            });
        }

        return {
            format: 'markdown',
            content,
            filename: `${this.name.replace(/\s+/g, '_')}_${Date.now()}.md`
        };
    }

    // Validation
    validate() {
        const issues = [];

        if (!this.name || this.name.trim() === '') {
            issues.push('Report model must have a name');
        }

        const validFormats = ['html', 'json', 'xml', 'text', 'markdown'];
        if (!validFormats.includes(this.configuration.format)) {
            issues.push(`Invalid format. Must be one of: ${validFormats.join(', ')}`);
        }

        if (!this.configuration.outputPath || this.configuration.outputPath.trim() === '') {
            issues.push('Output path is required');
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Cloning and serialization
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            configuration: this.configuration,
            data: this.data,
            sections: this.sections,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        return new TestReportModel(data);
    }

    // Get summary
    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            format: this.configuration.format,
            testResultsCount: this.data.testResults.length,
            hasMetrics: !!this.data.metrics,
            hasCoverage: !!this.data.coverage,
            createdAt: this.metadata.createdAt
        };
    }
}