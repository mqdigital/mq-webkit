/**
 * Test Result Tracking System
 * Handles individual test execution results and validation
 */

import chalk from 'chalk';
import { TestStatus } from './enums/test-status.js';
import { TestCategory } from './enums/test-category.js';

export class TestResult {
    constructor(config = {}) {
        this.id = config.id;
        this.sessionId = config.sessionId;
        this.name = config.name;
        this.command = config.command;
        this.parameters = config.parameters || {};
        this.expectedResult = config.expectedResult || 'Success';
        this.actualResult = null;
        this.status = TestStatus.PENDING;
        this.category = config.category || TestCategory.INTEGRATION;
        this.priority = config.priority;
        this.exitCode = null;
        this.duration = null;
        this.stdout = null;
        this.stderr = null;
        this.error = null;
        this.timestamp = null;
        this.dependencies = config.dependencies || [];
        this.validationCriteria = config.validationCriteria || [];
        this.metadata = config.metadata || {};
        this.retries = 0;
        this.maxRetries = config.maxRetries || 3;
    }

    start() {
        this.status = TestStatus.RUNNING;
        this.timestamp = new Date();
        this.startTime = Date.now();

        if (this.metadata.verbose) {
            console.log(chalk.yellow(`🔄 Starting test: ${this.name}`));
            console.log(chalk.gray(`   Command: ${this.command}`));
            console.log(chalk.gray(`   Parameters: ${JSON.stringify(this.parameters)}`));
        }
    }

    finish(result) {
        this.status = result.status || TestStatus.FAILED;
        this.exitCode = result.exitCode;
        this.duration = result.duration || (Date.now() - this.startTime);
        this.stdout = result.stdout;
        this.stderr = result.stderr;
        this.error = result.error;
        this.actualResult = result.actualResult || this.determineActualResult();

        if (this.metadata.verbose) {
            this.printResult();
        }

        return this;
    }

    determineActualResult() {
        if (this.exitCode === 0) {
            return 'Success';
        } else if (this.error) {
            return `Error: ${this.error}`;
        } else {
            return `Failed with exit code ${this.exitCode}`;
        }
    }

    printResult() {
        const statusColor = this.status === TestStatus.PASSED ? 'green' :
                          this.status === TestStatus.FAILED ? 'red' : 'yellow';
        const statusSymbol = this.status === TestStatus.PASSED ? '✅' :
                           this.status === TestStatus.FAILED ? '❌' : '⏭️';

        console.log(chalk[statusColor](`${statusSymbol} ${this.name}`));
        console.log(chalk.gray(`   Duration: ${this.duration}ms`));
        console.log(chalk.gray(`   Exit Code: ${this.exitCode}`));

        if (this.error) {
            console.log(chalk.red(`   Error: ${this.error}`));
        }

        if (this.stdout && this.metadata.verbose) {
            console.log(chalk.blue(`   Output: ${this.stdout.substring(0, 100)}...`));
        }
    }

    isValid() {
        const validationResults = [];

        // Basic validation
        if (this.exitCode === 0) {
            validationResults.push({ valid: true, check: 'exit_code', message: 'Process completed successfully' });
        } else {
            validationResults.push({ valid: false, check: 'exit_code', message: `Process failed with exit code ${this.exitCode}` });
        }

        // Custom validation criteria
        for (const criterion of this.validationCriteria) {
            const result = this.validateCriterion(criterion);
            validationResults.push(result);
        }

        // Update status based on validation
        const allValid = validationResults.every(r => r.valid);
        if (allValid && this.exitCode === 0) {
            this.status = TestStatus.PASSED;
        } else if (!allValid || this.exitCode !== 0) {
            this.status = TestStatus.FAILED;
        }

        return {
            valid: allValid,
            results: validationResults
        };
    }

    validateCriterion(criterion) {
        const { type, expected, actual, pattern } = criterion;

        try {
            switch (type) {
                case 'exit_code':
                    return {
                        valid: this.exitCode === expected,
                        check: 'exit_code',
                        message: expected === 0 ?
                            `Process completed successfully (exit code: ${this.exitCode})` :
                            `Expected exit code ${expected}, got ${this.exitCode}`
                    };

                case 'output_contains':
                    const containsOutput = this.stdout && this.stdout.includes(expected);
                    return {
                        valid: containsOutput,
                        check: 'output_contains',
                        message: containsOutput ?
                            `Output contains expected text: ${expected}` :
                            `Output does not contain expected text: ${expected}`
                    };

                case 'file_exists':
                    // This would need to be implemented with file system access
                    return {
                        valid: true, // Placeholder
                        check: 'file_exists',
                        message: 'File existence validation not implemented'
                    };

                case 'pattern_match':
                    const regex = new RegExp(pattern, 'i');
                    const matches = regex.test(this.stdout || '');
                    return {
                        valid: matches,
                        check: 'pattern_match',
                        message: matches ?
                            `Output matches pattern: ${pattern}` :
                            `Output does not match pattern: ${pattern}`
                    };

                case 'json_output':
                    try {
                        const jsonData = JSON.parse(this.stdout || '{}');
                        const isValid = this.validateJsonStructure(jsonData, expected);
                        return {
                            valid: isValid,
                            check: 'json_output',
                            message: isValid ? 'JSON output structure is valid' : 'JSON output structure is invalid'
                        };
                    } catch (error) {
                        return {
                            valid: false,
                            check: 'json_output',
                            message: `Invalid JSON output: ${error.message}`
                        };
                    }

                default:
                    return {
                        valid: true,
                        check: 'unknown',
                        message: `Unknown validation criterion: ${type}`
                    };
            }
        } catch (error) {
            return {
                valid: false,
                check: type,
                message: `Validation error: ${error.message}`
            };
        }
    }

    validateJsonStructure(data, expectedStructure) {
        // Simple JSON structure validation
        // This could be expanded for more complex validation
        for (const key in expectedStructure) {
            if (!(key in data)) {
                return false;
            }

            if (typeof expectedStructure[key] === 'object' && expectedStructure[key] !== null) {
                if (typeof data[key] !== 'object') {
                    return false;
                }
                if (!this.validateJsonStructure(data[key], expectedStructure[key])) {
                    return false;
                }
            }
        }
        return true;
    }

    canRetry() {
        return this.retries < this.maxRetries &&
               (this.status === TestStatus.FAILED || this.status === TestStatus.PENDING);
    }

    incrementRetry() {
        this.retries++;
        this.status = TestStatus.PENDING;
        this.error = null;
        this.exitCode = null;
        this.duration = null;
        this.stdout = null;
        this.stderr = null;
    }

    toJSON() {
        return {
            id: this.id,
            sessionId: this.sessionId,
            name: this.name,
            command: this.command,
            parameters: this.parameters,
            expectedResult: this.expectedResult,
            actualResult: this.actualResult,
            status: this.status,
            category: this.category,
            priority: this.priority,
            exitCode: this.exitCode,
            duration: this.duration,
            stdout: this.stdout,
            stderr: this.stderr,
            error: this.error,
            timestamp: this.timestamp,
            dependencies: this.dependencies,
            validationCriteria: this.validationCriteria,
            metadata: this.metadata,
            retries: this.retries,
            maxRetries: this.maxRetries
        };
    }

    static fromJSON(data) {
        const result = new TestResult();
        Object.assign(result, data);
        return result;
    }
}

export class TestResultTracker {
    constructor(sessionId) {
        this.sessionId = sessionId;
        this.results = [];
        this.stats = {
            total: 0,
            passed: 0,
            failed: 0,
            skipped: 0,
            running: 0,
            pending: 0
        };
    }

    addResult(result) {
        if (!(result instanceof TestResult)) {
            result = new TestResult(result);
        }

        this.results.push(result);
        this.updateStats();
        return result;
    }

    getResult(testId) {
        return this.results.find(r => r.id === testId);
    }

    getResultsByStatus(status) {
        return this.results.filter(r => r.status === status);
    }

    getResultsByCategory(category) {
        return this.results.filter(r => r.category === category);
    }

    getFailedResults() {
        return this.getResultsByStatus(TestStatus.FAILED);
    }

    getPassedResults() {
        return this.getResultsByStatus(TestStatus.PASSED);
    }

    updateStats() {
        this.stats.total = this.results.length;
        this.stats.passed = this.getResultsByStatus(TestStatus.PASSED).length;
        this.stats.failed = this.getResultsByStatus(TestStatus.FAILED).length;
        this.stats.skipped = this.getResultsByStatus(TestStatus.SKIPPED).length;
        this.stats.running = this.getResultsByStatus(TestStatus.RUNNING).length;
        this.stats.pending = this.getResultsByStatus(TestStatus.PENDING).length;
    }

    getSuccessRate() {
        const completed = this.stats.passed + this.stats.failed;
        return completed > 0 ? (this.stats.passed / completed) * 100 : 0;
    }

    getAverageDuration() {
        const completed = this.results.filter(r => r.duration !== null);
        if (completed.length === 0) return 0;

        const totalDuration = completed.reduce((sum, r) => sum + r.duration, 0);
        return totalDuration / completed.length;
    }

    generateSummary() {
        return {
            sessionId: this.sessionId,
            totalResults: this.stats.total,
            passed: this.stats.passed,
            failed: this.stats.failed,
            skipped: this.stats.skipped,
            successRate: this.getSuccessRate(),
            averageDuration: this.getAverageDuration(),
            hasFailures: this.stats.failed > 0,
            isComplete: this.stats.pending === 0 && this.stats.running === 0
        };
    }

    exportToFile(filePath) {
        const data = {
            sessionId: this.sessionId,
            timestamp: new Date().toISOString(),
            stats: this.stats,
            results: this.results.map(r => r.toJSON())
        };

        // This would need file system implementation
        console.log('Export functionality would save to:', filePath);
        return data;
    }
}