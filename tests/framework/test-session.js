/**
 * Test Session Management Core
 * Manages complete testing sessions with multiple test executions
 */

import chalk from 'chalk';
import { randomUUID } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { TestStatus } from './enums/test-status.js';
import { TestCategory } from './enums/test-category.js';
import { TestPriority } from './enums/test-priority.js';

export class TestSession {
    constructor(config = {}) {
        this.id = config.id || randomUUID();
        this.timestamp = new Date();
        this.status = TestStatus.PENDING;
        this.config = {
            cleanupEnabled: config.cleanupEnabled ?? true,
            verbose: config.verbose ?? false,
            timeout: config.timeout ?? 30000,
            ...config
        };

        this.environment = {
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            ...config.environment
        };

        this.tests = [];
        this.summary = {
            totalTests: 0,
            passedTests: 0,
            failedTests: 0,
            skippedTests: 0,
            successRate: 0,
            totalDuration: 0,
            averageDuration: 0,
            commandsTested: [],
            startTime: null,
            endTime: null
        };

        this.metadata = {
            description: config.description || 'Comprehensive CLI testing session',
            tags: config.tags || [],
            createdBy: 'WebKit CLI Test Framework',
            version: '1.0.0'
        };

        this.results = [];
        this.errors = [];
    }

    async initialize() {
        console.log(chalk.blue('🚀 Initializing test session...'));
        console.log(chalk.cyan(`📋 Session ID: ${this.id}`));
        console.log(chalk.cyan(`📅 Started: ${this.timestamp.toISOString()}`));

        this.status = TestStatus.RUNNING;
        this.summary.startTime = this.timestamp;

        // Create session log file
        await this.createLogFile();

        console.log(chalk.green('✅ Test session initialized successfully'));
        return this;
    }

    async addTest(testDefinition) {
        const test = {
            id: randomUUID(),
            sessionId: this.id,
            name: testDefinition.name,
            command: testDefinition.command,
            parameters: testDefinition.parameters || {},
            expectedResult: testDefinition.expectedResult || 'Success',
            actualResult: null,
            status: TestStatus.PENDING,
            category: testDefinition.category || TestCategory.INTEGRATION,
            priority: testDefinition.priority || TestPriority.MEDIUM,
            exitCode: null,
            duration: null,
            stdout: null,
            stderr: null,
            error: null,
            timestamp: null,
            dependencies: testDefinition.dependencies || [],
            validationCriteria: testDefinition.validationCriteria || []
        };

        this.tests.push(test);
        this.summary.totalTests++;

        if (this.config.verbose) {
            console.log(chalk.blue(`📝 Added test: ${test.name}`));
        }

        return test;
    }

    async startTest(testId) {
        const test = this.tests.find(t => t.id === testId);
        if (!test) {
            throw new Error(`Test not found: ${testId}`);
        }

        test.status = TestStatus.RUNNING;
        test.timestamp = new Date();

        if (this.config.verbose) {
            console.log(chalk.yellow(`🔄 Starting test: ${test.name}`));
        }

        this.logEvent(`Test started: ${test.name}`, { testId, command: test.command });
    }

    async finishTest(testId, result) {
        const test = this.tests.find(t => t.id === testId);
        if (!test) {
            throw new Error(`Test not found: ${testId}`);
        }

        test.status = result.status;
        test.exitCode = result.exitCode;
        test.duration = result.duration;
        test.stdout = result.stdout;
        test.stderr = result.stderr;
        test.error = result.error;
        test.actualResult = result.actualResult || 'Unknown';

        // Update summary
        this.updateSummary(test);

        if (this.config.verbose) {
            const statusColor = test.status === TestStatus.PASSED ? 'green' :
                              test.status === TestStatus.FAILED ? 'red' : 'yellow';
            const statusSymbol = test.status === TestStatus.PASSED ? '✅' :
                               test.status === TestStatus.FAILED ? '❌' : '⏭️';
            console.log(chalk[statusColor](`${statusSymbol} Test completed: ${test.name}`));
        }

        this.logEvent(`Test completed: ${test.name}`, {
            testId,
            status: test.status,
            duration: test.duration,
            exitCode: test.exitCode
        });

        return test;
    }

    async skipTest(testId, reason = 'Skipped') {
        const test = this.tests.find(t => t.id === testId);
        if (!test) {
            throw new Error(`Test not found: ${testId}`);
        }

        test.status = TestStatus.SKIPPED;
        test.error = reason;
        test.timestamp = new Date();

        this.summary.skippedTests++;
        this.updateSummary();

        if (this.config.verbose) {
            console.log(chalk.yellow(`⏭️  Test skipped: ${test.name} - ${reason}`));
        }

        this.logEvent(`Test skipped: ${test.name}`, { testId, reason });

        return test;
    }

    async complete() {
        this.status = TestStatus.COMPLETED;
        this.summary.endTime = new Date();
        this.summary.totalDuration = this.summary.endTime - this.summary.startTime;

        if (this.summary.totalTests > 0) {
            this.summary.averageDuration = this.summary.totalDuration / this.summary.totalTests;
        }

        console.log(chalk.blue('🏁 Test session completed'));
        console.log(chalk.cyan(`📊 Results:`));
        console.log(chalk.cyan(`   Total Tests: ${this.summary.totalTests}`));
        console.log(chalk.green(`   ✅ Passed: ${this.summary.passedTests}`));
        console.log(chalk.red(`   ❌ Failed: ${this.summary.failedTests}`));
        console.log(chalk.yellow(`   ⏭️  Skipped: ${this.summary.skippedTests}`));
        console.log(chalk.cyan(`   📈 Success Rate: ${this.summary.successRate.toFixed(1)}%`));
        console.log(chalk.cyan(`   ⏱️  Duration: ${this.summary.totalDuration}ms`));

        await this.saveResults();
        await this.generateReport();

        return this;
    }

    updateSummary(test) {
        switch (test.status) {
            case TestStatus.PASSED:
                this.summary.passedTests++;
                break;
            case TestStatus.FAILED:
                this.summary.failedTests++;
                this.errors.push({
                    testId: test.id,
                    testName: test.name,
                    error: test.error,
                    command: test.command,
                    timestamp: test.timestamp
                });
                break;
            case TestStatus.SKIPPED:
                this.summary.skippedTests++;
                break;
        }

        // Calculate success rate
        const completedTests = this.summary.passedTests + this.summary.failedTests;
        if (completedTests > 0) {
            this.summary.successRate = (this.summary.passedTests / completedTests) * 100;
        }

        // Track commands tested
        if (test.command && !this.summary.commandsTested.includes(test.command)) {
            this.summary.commandsTested.push(test.command);
        }
    }

    async saveResults() {
        const resultsPath = this.getResultsPath();
        const results = {
            session: {
                id: this.id,
                timestamp: this.timestamp,
                status: this.status,
                duration: this.summary.totalDuration
            },
            summary: this.summary,
            tests: this.tests,
            errors: this.errors,
            metadata: this.metadata,
            environment: this.environment
        };

        writeFileSync(resultsPath, JSON.stringify(results, null, 2));

        if (this.config.verbose) {
            console.log(chalk.green(`💾 Results saved to: ${resultsPath}`));
        }
    }

    async generateReport() {
        const reportPath = this.getReportPath();
        const report = {
            title: 'WebKit CLI Test Report',
            session: this.id,
            generatedAt: new Date().toISOString(),
            summary: this.summary,
            isProductionReady: this.isProductionReady(),
            recommendations: this.getRecommendations(),
            failedTests: this.tests.filter(t => t.status === TestStatus.FAILED),
            passedTests: this.tests.filter(t => t.status === TestStatus.PASSED)
        };

        writeFileSync(reportPath, JSON.stringify(report, null, 2));

        console.log(chalk.green(`📊 Report generated: ${reportPath}`));
    }

    isProductionReady() {
        const criticalTests = this.tests.filter(t => t.priority === TestPriority.CRITICAL);
        const criticalPassed = criticalTests.filter(t => t.status === TestStatus.PASSED);

        return {
            ready: this.summary.successRate >= 95 && criticalPassed.length === criticalTests.length,
            successRate: this.summary.successRate,
            criticalTests: criticalTests.length,
            criticalPassed: criticalPassed.length
        };
    }

    getRecommendations() {
        const recommendations = [];

        if (this.summary.successRate < 95) {
            recommendations.push({
                priority: 'HIGH',
                message: 'Success rate below 95%. Review failed tests and fix underlying issues.'
            });
        }

        if (this.summary.failedTests > 0) {
            recommendations.push({
                priority: 'MEDIUM',
                message: `${this.summary.failedTests} tests failed. Investigate error patterns.`
            });
        }

        if (this.summary.averageDuration > 10000) {
            recommendations.push({
                priority: 'LOW',
                message: 'Average test duration is high. Consider optimizing test performance.'
            });
        }

        return recommendations;
    }

    getResultsPath() {
        return join(this.config.baseDir || '/tmp/webkit-cli-test', 'results', `${this.id}.json`);
    }

    getReportPath() {
        return join(this.config.baseDir || '/tmp/webkit-cli-test', 'reports', `${this.id}.json`);
    }

    async createLogFile() {
        const logPath = this.getLogPath();
        const logContent = {
            sessionId: this.id,
            timestamp: this.timestamp,
            config: this.config,
            events: []
        };

        writeFileSync(logPath, JSON.stringify(logContent, null, 2));
    }

    logEvent(message, data = {}) {
        const logPath = this.getLogPath();
        const event = {
            timestamp: new Date().toISOString(),
            message,
            data
        };

        try {
            const logContent = JSON.parse(readFileSync(logPath, 'utf8'));
            logContent.events.push(event);
            writeFileSync(logPath, JSON.stringify(logContent, null, 2));
        } catch (error) {
            console.warn('Failed to write to log file:', error.message);
        }
    }

    getLogPath() {
        return join(this.config.baseDir || '/tmp/webkit-cli-test', 'logs', `${this.id}.json`);
    }

    getTestsByCategory(category) {
        return this.tests.filter(test => test.category === category);
    }

    getTestsByStatus(status) {
        return this.tests.filter(test => test.status === status);
    }

    getFailedTests() {
        return this.tests.filter(test => test.status === TestStatus.FAILED);
    }

    getTestStats() {
        return {
            total: this.tests.length,
            passed: this.tests.filter(t => t.status === TestStatus.PASSED).length,
            failed: this.tests.filter(t => t.status === TestStatus.FAILED).length,
            skipped: this.tests.filter(t => t.status === TestStatus.SKIPPED).length,
            running: this.tests.filter(t => t.status === TestStatus.RUNNING).length,
            pending: this.tests.filter(t => t.status === TestStatus.PENDING).length
        };
    }
}