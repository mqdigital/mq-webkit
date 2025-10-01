/**
 * Test Metrics Model
 * Collects, analyzes, and reports performance and quality metrics for tests
 */

export class TestMetricsModel {
    constructor(config = {}) {
        this.id = config.id || `metrics-${Date.now()}`;
        this.name = config.name || 'Test Metrics';
        this.description = config.description || '';

        // Metrics collection configuration
        this.configuration = {
            enabled: config.enabled ?? true,
            collectSystemMetrics: config.collectSystemMetrics ?? true,
            collectTestMetrics: config.collectTestMetrics ?? true,
            collectCoverageMetrics: config.collectCoverageMetrics ?? true,
            samplingInterval: config.samplingInterval || 1000,
            retentionPeriod: config.retentionPeriod || 7 * 24 * 60 * 60 * 1000, // 7 days
            maxDataPoints: config.maxDataPoints || 1000,
            ...config.configuration
        };

        // Metrics thresholds
        this.thresholds = {
            memory: {
                warning: config.memoryWarningThreshold || 512 * 1024 * 1024, // 512MB
                critical: config.memoryCriticalThreshold || 1024 * 1024 * 1024, // 1GB
                ...config.memoryThresholds
            },
            cpu: {
                warning: config.cpuWarningThreshold || 70, // 70%
                critical: config.cpuCriticalThreshold || 90, // 90%
                ...config.cpuThresholds
            },
            duration: {
                warning: config.durationWarningThreshold || 30000, // 30s
                critical: config.durationCriticalThreshold || 60000, // 60s
                ...config.durationThresholds
            },
            successRate: {
                warning: config.successRateWarningThreshold || 80, // 80%
                critical: config.successRateCriticalThreshold || 60, // 60%
                ...config.successRateThresholds
            },
            ...config.thresholds
        };

        // Metrics data storage
        this.data = {
            system: [],
            tests: [],
            coverage: [],
            aggregates: {
                totalTests: 0,
                passedTests: 0,
                failedTests: 0,
                skippedTests: 0,
                totalDuration: 0,
                averageDuration: 0,
                successRate: 0,
                memoryUsage: {
                    average: 0,
                    peak: 0,
                    min: 0
                },
                cpuUsage: {
                    average: 0,
                    peak: 0,
                    min: 0
                }
            }
        };

        // Real-time metrics
        this.realTime = {
            currentMemory: 0,
            currentCpu: 0,
            activeTests: 0,
            testQueueLength: 0,
            lastUpdated: null
        };

        // Historical data
        this.history = {
            daily: [],
            weekly: [],
            monthly: []
        };

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            version: '1.0.0',
            ...config.metadata
        };
    }

    // Start metrics collection
    startCollection() {
        if (!this.configuration.enabled) {
            return;
        }

        this.collectionInterval = setInterval(() => {
            this.collectMetrics();
        }, this.configuration.samplingInterval);

        this.realTime.lastUpdated = new Date();
    }

    // Stop metrics collection
    stopCollection() {
        if (this.collectionInterval) {
            clearInterval(this.collectionInterval);
            this.collectionInterval = null;
        }
    }

    // Collect metrics
    collectMetrics() {
        const timestamp = new Date();

        if (this.configuration.collectSystemMetrics) {
            this.collectSystemMetrics(timestamp);
        }

        this.cleanupOldData();
    }

    // Collect system metrics
    collectSystemMetrics(timestamp) {
        const memoryUsage = process.memoryUsage();
        const cpuUsage = process.cpuUsage();

        const systemMetrics = {
            timestamp,
            memory: {
                rss: memoryUsage.rss,
                heapTotal: memoryUsage.heapTotal,
                heapUsed: memoryUsage.heapUsed,
                external: memoryUsage.external,
                arrayBuffers: memoryUsage.arrayBuffers
            },
            cpu: {
                user: cpuUsage.user,
                system: cpuUsage.system
            },
            uptime: process.uptime(),
            pid: process.pid
        };

        this.data.system.push(systemMetrics);
        this.updateRealTimeMetrics(systemMetrics);
    }

    // Update real-time metrics
    updateRealTimeMetrics(systemMetrics) {
        this.realTime.currentMemory = systemMetrics.memory.heapUsed;
        this.realTime.currentCpu = this.calculateCpuPercentage(systemMetrics.cpu);
        this.realTime.lastUpdated = new Date();
    }

    // Calculate CPU percentage
    calculateCpuPercentage(cpuUsage) {
        // This is a simplified calculation
        // In a real implementation, you'd track previous CPU usage and calculate the delta
        return Math.min(100, (cpuUsage.user + cpuUsage.system) / 1000000); // Convert to percentage
    }

    // Record test metrics
    recordTestMetrics(testResult) {
        if (!this.configuration.collectTestMetrics) {
            return;
        }

        const testMetrics = {
            testId: testResult.testId,
            testName: testResult.testName,
            timestamp: new Date(),
            duration: testResult.duration,
            status: testResult.status,
            memoryUsage: testResult.memoryUsage,
            cpuUsage: testResult.cpuUsage,
            assertions: testResult.assertions,
            validationResults: testResult.validationResults
        };

        this.data.tests.push(testMetrics);
        this.updateAggregates();
    }

    // Record coverage metrics
    recordCoverageMetrics(coverageData) {
        if (!this.configuration.collectCoverageMetrics) {
            return;
        }

        const coverageMetrics = {
            timestamp: new Date(),
            statements: coverageData.statements,
            branches: coverageData.branches,
            functions: coverageData.functions,
            lines: coverageData.lines,
            total: coverageData.total
        };

        this.data.coverage.push(coverageMetrics);
    }

    // Update aggregate metrics
    updateAggregates() {
        const tests = this.data.tests;
        const system = this.data.system;

        // Test aggregates
        this.data.aggregates.totalTests = tests.length;
        this.data.aggregates.passedTests = tests.filter(t => t.status === 'PASSED').length;
        this.data.aggregates.failedTests = tests.filter(t => t.status === 'FAILED').length;
        this.data.aggregates.skippedTests = tests.filter(t => t.status === 'SKIPPED').length;

        const totalDuration = tests.reduce((sum, t) => sum + t.duration, 0);
        this.data.aggregates.totalDuration = totalDuration;
        this.data.aggregates.averageDuration = tests.length > 0 ? totalDuration / tests.length : 0;

        const successRate = tests.length > 0 ?
            (this.data.aggregates.passedTests / tests.length) * 100 : 0;
        this.data.aggregates.successRate = successRate;

        // Memory aggregates
        if (system.length > 0) {
            const memoryValues = system.map(s => s.memory.heapUsed);
            this.data.aggregates.memoryUsage = {
                average: memoryValues.reduce((sum, val) => sum + val, 0) / memoryValues.length,
                peak: Math.max(...memoryValues),
                min: Math.min(...memoryValues)
            };
        }

        // CPU aggregates
        if (system.length > 0) {
            const cpuValues = system.map(s => this.calculateCpuPercentage(s.cpu));
            this.data.aggregates.cpuUsage = {
                average: cpuValues.reduce((sum, val) => sum + val, 0) / cpuValues.length,
                peak: Math.max(...cpuValues),
                min: Math.min(...cpuValues)
            };
        }
    }

    // Get current metrics summary
    getCurrentMetrics() {
        return {
            timestamp: new Date(),
            realTime: this.realTime,
            aggregates: this.data.aggregates,
            thresholds: this.thresholds,
            health: this.calculateHealthScore()
        };
    }

    // Calculate health score
    calculateHealthScore() {
        const aggregates = this.data.aggregates;
        const thresholds = this.thresholds;

        let score = 100;
        let issues = [];

        // Success rate
        if (aggregates.successRate < thresholds.successRate.critical) {
            score -= 30;
            issues.push('Critical success rate');
        } else if (aggregates.successRate < thresholds.successRate.warning) {
            score -= 15;
            issues.push('Low success rate');
        }

        // Memory usage
        if (aggregates.memoryUsage.average > thresholds.memory.critical) {
            score -= 25;
            issues.push('Critical memory usage');
        } else if (aggregates.memoryUsage.average > thresholds.memory.warning) {
            score -= 10;
            issues.push('High memory usage');
        }

        // CPU usage
        if (aggregates.cpuUsage.average > thresholds.cpu.critical) {
            score -= 20;
            issues.push('Critical CPU usage');
        } else if (aggregates.cpuUsage.average > thresholds.cpu.warning) {
            score -= 10;
            issues.push('High CPU usage');
        }

        // Average test duration
        if (aggregates.averageDuration > thresholds.duration.critical) {
            score -= 15;
            issues.push('Critical test duration');
        } else if (aggregates.averageDuration > thresholds.duration.warning) {
            score -= 5;
            issues.push('Slow test duration');
        }

        return {
            score: Math.max(0, score),
            status: score >= 80 ? 'HEALTHY' : score >= 60 ? 'WARNING' : 'CRITICAL',
            issues
        };
    }

    // Get metrics trends
    getTrends(timeRange = '1h') {
        const now = new Date();
        const rangeMs = this.parseTimeRange(timeRange);
        const cutoff = new Date(now.getTime() - rangeMs);

        const recentSystem = this.data.system.filter(s => s.timestamp >= cutoff);
        const recentTests = this.data.tests.filter(t => t.timestamp >= cutoff);

        return {
            timeRange,
            dataPoints: recentSystem.length,
            memoryTrend: this.calculateTrend(recentSystem.map(s => s.memory.heapUsed)),
            cpuTrend: this.calculateTrend(recentSystem.map(s => this.calculateCpuPercentage(s.cpu))),
            testDurationTrend: this.calculateTrend(recentTests.map(t => t.duration)),
            successRateTrend: this.calculateSuccessRateTrend(recentTests)
        };
    }

    // Parse time range
    parseTimeRange(timeRange) {
        const units = {
            's': 1000,
            'm': 60 * 1000,
            'h': 60 * 60 * 1000,
            'd': 24 * 60 * 60 * 1000
        };

        const match = timeRange.match(/^(\d+)([smhd])$/);
        if (match) {
            const value = parseInt(match[1]);
            const unit = units[match[2]];
            return value * unit;
        }

        return 60 * 60 * 1000; // Default 1 hour
    }

    // Calculate trend
    calculateTrend(values) {
        if (values.length < 2) return { direction: 'stable', change: 0 };

        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));

        const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

        const change = ((secondAvg - firstAvg) / firstAvg) * 100;

        let direction = 'stable';
        if (Math.abs(change) > 10) {
            direction = change > 0 ? 'increasing' : 'decreasing';
        }

        return { direction, change, firstAvg, secondAvg };
    }

    // Calculate success rate trend
    calculateSuccessRateTrend(tests) {
        if (tests.length < 2) return { direction: 'stable', change: 0 };

        const firstHalf = tests.slice(0, Math.floor(tests.length / 2));
        const secondHalf = tests.slice(Math.floor(tests.length / 2));

        const firstRate = (firstHalf.filter(t => t.status === 'PASSED').length / firstHalf.length) * 100;
        const secondRate = (secondHalf.filter(t => t.status === 'PASSED').length / secondHalf.length) * 100;

        const change = secondRate - firstRate;

        let direction = 'stable';
        if (Math.abs(change) > 5) {
            direction = change > 0 ? 'improving' : 'declining';
        }

        return { direction, change, firstRate, secondRate };
    }

    // Generate metrics report
    generateReport() {
        const current = this.getCurrentMetrics();
        const trends = this.getTrends();

        return {
            summary: {
                totalTests: current.aggregates.totalTests,
                successRate: current.aggregates.successRate,
                averageDuration: current.aggregates.averageDuration,
                healthScore: current.health.score,
                healthStatus: current.health.status
            },
            performance: {
                memory: {
                    current: current.realTime.currentMemory,
                    average: current.aggregates.memoryUsage.average,
                    peak: current.aggregates.memoryUsage.peak,
                    threshold: this.thresholds.memory.warning
                },
                cpu: {
                    current: current.realTime.currentCpu,
                    average: current.aggregates.cpuUsage.average,
                    peak: current.aggregates.cpuUsage.peak,
                    threshold: this.thresholds.cpu.warning
                }
            },
            trends,
            recommendations: this.generateRecommendations(current, trends),
            generatedAt: new Date()
        };
    }

    // Generate recommendations
    generateRecommendations(current, trends) {
        const recommendations = [];

        // Memory recommendations
        if (current.realTime.currentMemory > this.thresholds.memory.warning) {
            recommendations.push({
                type: 'memory',
                priority: 'high',
                message: 'Memory usage is high. Consider optimizing test memory usage or adding more memory.',
                current: current.realTime.currentMemory,
                threshold: this.thresholds.memory.warning
            });
        }

        // CPU recommendations
        if (current.realTime.currentCpu > this.thresholds.cpu.warning) {
            recommendations.push({
                type: 'cpu',
                priority: 'high',
                message: 'CPU usage is high. Consider optimizing test performance or reducing parallel execution.',
                current: current.realTime.currentCpu,
                threshold: this.thresholds.cpu.warning
            });
        }

        // Success rate recommendations
        if (current.aggregates.successRate < this.thresholds.successRate.warning) {
            recommendations.push({
                type: 'success_rate',
                priority: 'medium',
                message: 'Test success rate is low. Review and fix failing tests.',
                current: current.aggregates.successRate,
                threshold: this.thresholds.successRate.warning
            });
        }

        // Duration recommendations
        if (current.aggregates.averageDuration > this.thresholds.duration.warning) {
            recommendations.push({
                type: 'duration',
                priority: 'medium',
                message: 'Tests are running slowly. Consider optimizing test performance.',
                current: current.aggregates.averageDuration,
                threshold: this.thresholds.duration.warning
            });
        }

        // Trend-based recommendations
        if (trends.memoryTrend.direction === 'increasing' && trends.memoryTrend.change > 20) {
            recommendations.push({
                type: 'memory_trend',
                priority: 'medium',
                message: 'Memory usage is trending upward. Monitor closely.',
                change: trends.memoryTrend.change
            });
        }

        return recommendations;
    }

    // Cleanup old data
    cleanupOldData() {
        const cutoff = new Date(Date.now() - this.configuration.retentionPeriod);

        // Clean system metrics
        this.data.system = this.data.system.filter(s => s.timestamp > cutoff);

        // Clean test metrics
        this.data.tests = this.data.tests.filter(t => t.timestamp > cutoff);

        // Clean coverage metrics
        this.data.coverage = this.data.coverage.filter(c => c.timestamp > cutoff);

        // Limit data points
        if (this.data.system.length > this.configuration.maxDataPoints) {
            this.data.system = this.data.system.slice(-this.configuration.maxDataPoints);
        }

        if (this.data.tests.length > this.configuration.maxDataPoints) {
            this.data.tests = this.data.tests.slice(-this.configuration.maxDataPoints);
        }

        if (this.data.coverage.length > this.configuration.maxDataPoints) {
            this.data.coverage = this.data.coverage.slice(-this.configuration.maxDataPoints);
        }
    }

    // Export metrics data
    exportData(format = 'json') {
        const data = {
            id: this.id,
            name: this.name,
            current: this.getCurrentMetrics(),
            data: this.data,
            realTime: this.realTime,
            history: this.history,
            exportedAt: new Date()
        };

        switch (format) {
            case 'json':
                return JSON.stringify(data, null, 2);
            case 'csv':
                return this.exportToCSV(data);
            default:
                throw new Error(`Unsupported export format: ${format}`);
        }
    }

    // Export to CSV
    exportToCSV(data) {
        // Convert system metrics to CSV
        const systemHeaders = ['timestamp', 'rss', 'heapTotal', 'heapUsed', 'external', 'cpu'];
        const systemRows = data.data.system.map(s => [
            s.timestamp.toISOString(),
            s.memory.rss,
            s.memory.heapTotal,
            s.memory.heapUsed,
            s.memory.external,
            this.calculateCpuPercentage(s.cpu)
        ]);

        return [
            systemHeaders.join(','),
            ...systemRows.map(row => row.join(','))
        ].join('\n');
    }

    // Reset metrics
    reset() {
        this.data = {
            system: [],
            tests: [],
            coverage: [],
            aggregates: {
                totalTests: 0,
                passedTests: 0,
                failedTests: 0,
                skippedTests: 0,
                totalDuration: 0,
                averageDuration: 0,
                successRate: 0,
                memoryUsage: { average: 0, peak: 0, min: 0 },
                cpuUsage: { average: 0, peak: 0, min: 0 }
            }
        };

        this.realTime = {
            currentMemory: 0,
            currentCpu: 0,
            activeTests: 0,
            testQueueLength: 0,
            lastUpdated: null
        };

        this.metadata.lastModified = new Date();
    }

    // Validation
    validate() {
        const issues = [];

        if (!this.name || this.name.trim() === '') {
            issues.push('Metrics model must have a name');
        }

        if (this.configuration.samplingInterval < 100) {
            issues.push('Sampling interval must be at least 100ms');
        }

        if (this.configuration.retentionPeriod < 0) {
            issues.push('Retention period cannot be negative');
        }

        if (this.configuration.maxDataPoints < 1) {
            issues.push('Max data points must be at least 1');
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
            thresholds: this.thresholds,
            data: this.data,
            realTime: this.realTime,
            history: this.history,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        return new TestMetricsModel(data);
    }

    // Get summary
    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            enabled: this.configuration.enabled,
            totalTests: this.data.aggregates.totalTests,
            successRate: this.data.aggregates.successRate,
            healthScore: this.calculateHealthScore().score,
            lastUpdated: this.realTime.lastUpdated,
            createdAt: this.metadata.createdAt
        };
    }
}