/**
 * Test Execution Model
 * Manages the execution of test suites and test cases with proper lifecycle management
 */

export class TestExecutionModel {
    constructor(config = {}) {
        this.id = config.id || `execution-${Date.now()}`;
        this.name = config.name || 'Test Execution';
        this.description = config.description || '';
        this.type = config.type || 'SEQUENTIAL'; // SEQUENTIAL, PARALLEL, BATCH

        // Execution configuration
        this.configuration = {
            maxConcurrentTests: config.maxConcurrentTests || 5,
            timeout: config.timeout || 30000,
            retryCount: config.retryCount || 0,
            stopOnFailure: config.stopOnFailure ?? false,
            verbose: config.verbose ?? false,
            collectMetrics: config.collectMetrics ?? true,
            ...config.configuration
        };

        // Test suites and cases to execute
        this.testSuites = config.testSuites || [];
        this.testCases = config.testCases || [];

        // Execution context
        this.context = {
            workingDirectory: config.workingDirectory || process.cwd(),
            environment: config.environment || 'test',
            testData: config.testData || {},
            environmentVariables: config.environmentVariables || {},
            ...config.context
        };

        // Execution state
        this.state = {
            status: 'PENDING', // PENDING, RUNNING, COMPLETED, FAILED, CANCELLED
            startTime: null,
            endTime: null,
            duration: 0,
            progress: 0,
            currentTest: null,
            testQueue: [],
            completedTests: [],
            failedTests: [],
            skippedTests: []
        };

        // Results tracking
        this.results = {
            totalTests: 0,
            executedTests: 0,
            passedTests: 0,
            failedTests: 0,
            skippedTests: 0,
            successRate: 0,
            totalDuration: 0,
            testResults: [],
            executionLog: [],
            performanceMetrics: {
                startTime: null,
                endTime: null,
                memoryUsage: [],
                cpuUsage: [],
                testExecutionTimes: []
            }
        };

        // Event handlers
        this.eventHandlers = {
            onTestStart: config.onTestStart,
            onTestComplete: config.onTestComplete,
            onTestFailure: config.onTestFailure,
            onTestSkip: config.onTestSkip,
            onExecutionStart: config.onExecutionStart,
            onExecutionComplete: config.onExecutionComplete,
            onExecutionProgress: config.onExecutionProgress
        };

        // Retry configuration
        this.retryConfiguration = {
            maxRetries: config.maxRetries || 0,
            retryDelay: config.retryDelay || 1000,
            retryCondition: config.retryCondition || ((error, attempt) => attempt < this.retryConfiguration.maxRetries)
        };

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            ...config.metadata
        };
    }

    // Execution management
    async execute() {
        if (this.state.status !== 'PENDING') {
            throw new Error(`Execution cannot start from status: ${this.state.status}`);
        }

        this.state.status = 'RUNNING';
        this.state.startTime = new Date();
        this.results.performanceMetrics.startTime = this.state.startTime;

        // Initialize test queue
        this.initializeTestQueue();

        // Trigger execution start event
        await this.triggerEvent('onExecutionStart', this);

        try {
            // Execute based on type
            switch (this.type) {
                case 'SEQUENTIAL':
                    await this.executeSequential();
                    break;
                case 'PARALLEL':
                    await this.executeParallel();
                    break;
                case 'BATCH':
                    await this.executeBatch();
                    break;
                default:
                    throw new Error(`Unknown execution type: ${this.type}`);
            }

            // Complete execution
            await this.completeExecution();

        } catch (error) {
            await this.failExecution(error);
            throw error;
        }

        return this.results;
    }

    // Initialize test queue
    initializeTestQueue() {
        this.state.testQueue = [];

        // Add test cases from test suites
        for (const suite of this.testSuites) {
            for (const testCase of suite.testCases) {
                this.state.testQueue.push({
                    testCase,
                    suite,
                    priority: this.getTestPriority(testCase, suite),
                    estimatedDuration: testCase.getEstimatedDuration()
                });
            }
        }

        // Add individual test cases
        for (const testCase of this.testCases) {
            this.state.testQueue.push({
                testCase,
                suite: null,
                priority: this.getTestPriority(testCase),
                estimatedDuration: testCase.getEstimatedDuration()
            });
        }

        // Sort by priority (CRITICAL first)
        this.state.testQueue.sort((a, b) => {
            const priorityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3 };
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        });

        this.results.totalTests = this.state.testQueue.length;
    }

    // Get test priority
    getTestPriority(testCase, suite = null) {
        if (testCase.priority === 'CRITICAL' || testCase.priority === 'HIGH') {
            return testCase.priority;
        }
        if (suite && (suite.priority === 'CRITICAL' || suite.priority === 'HIGH')) {
            return suite.priority;
        }
        return testCase.priority || 'MEDIUM';
    }

    // Sequential execution
    async executeSequential() {
        for (const testInfo of this.state.testQueue) {
            if (this.state.status !== 'RUNNING') {
                break;
            }

            await this.executeTest(testInfo);
        }
    }

    // Parallel execution
    async executeParallel() {
        const maxConcurrent = this.configuration.maxConcurrentTests;
        const executingTests = new Set();
        let testIndex = 0;

        const processNextTest = async () => {
            if (testIndex >= this.state.testQueue.length || this.state.status !== 'RUNNING') {
                return;
            }

            const testInfo = this.state.testQueue[testIndex++];
            executingTests.add(testInfo);

            try {
                await this.executeTest(testInfo);
            } finally {
                executingTests.delete(testInfo);
                processNextTest();
            }
        };

        // Start initial batch of tests
        const initialBatch = Math.min(maxConcurrent, this.state.testQueue.length);
        for (let i = 0; i < initialBatch; i++) {
            processNextTest();
        }
    }

    // Batch execution
    async executeBatch() {
        const batchSize = this.configuration.maxConcurrentTests || 5;
        const batches = [];

        // Create batches
        for (let i = 0; i < this.state.testQueue.length; i += batchSize) {
            batches.push(this.state.testQueue.slice(i, i + batchSize));
        }

        // Execute batches sequentially, tests in parallel within batches
        for (const batch of batches) {
            if (this.state.status !== 'RUNNING') {
                break;
            }

            await Promise.all(batch.map(testInfo => this.executeTest(testInfo)));
        }
    }

    // Execute individual test
    async executeTest(testInfo) {
        const { testCase, suite } = testInfo;

        // Set current test
        this.state.currentTest = testCase;
        this.updateProgress();

        // Trigger test start event
        await this.triggerEvent('onTestStart', testCase, suite);

        // Test execution with retry logic
        let attempt = 0;
        let testResult;

        while (attempt <= this.retryConfiguration.maxRetries) {
            try {
                testResult = await this.executeTestWithRetry(testCase, suite, attempt);
                break;
            } catch (error) {
                attempt++;
                if (attempt > this.retryConfiguration.maxRetries || !this.shouldRetry(error, attempt)) {
                    testResult = {
                        testCase,
                        suite,
                        status: 'FAILED',
                        error: error.message,
                        duration: 0,
                        attempt,
                        executionLog: [`Test failed on attempt ${attempt}: ${error.message}`]
                    };
                    break;
                }

                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, this.retryConfiguration.retryDelay));
            }
        }

        // Process test result
        this.processTestResult(testResult);

        // Trigger appropriate event based on result
        if (testResult.status === 'PASSED') {
            await this.triggerEvent('onTestComplete', testResult, suite);
        } else if (testResult.status === 'FAILED') {
            await this.triggerEvent('onTestFailure', testResult, suite);
        } else if (testResult.status === 'SKIPPED') {
            await this.triggerEvent('onTestSkip', testResult, suite);
        }

        // Clear current test
        this.state.currentTest = null;
    }

    // Execute test with retry
    async executeTestWithRetry(testCase, suite, attempt) {
        const startTime = Date.now();
        const executionContext = {
            ...this.context,
            suite,
            attempt,
            executionId: this.id
        };

        try {
            // Execute test
            const result = await testCase.execute(executionContext);
            const duration = Date.now() - startTime;

            return {
                testCase,
                suite,
                status: result.status,
                duration,
                output: result.output,
                error: result.error,
                attempt,
                assertions: result.assertions,
                validationResults: result.validationResults,
                executionLog: result.executionLog,
                performanceMetrics: result.performanceMetrics
            };
        } catch (error) {
            const duration = Date.now() - startTime;
            throw {
                message: error.message,
                stack: error.stack,
                duration,
                attempt
            };
        }
    }

    // Determine if test should be retried
    shouldRetry(error, attempt) {
        return this.retryConfiguration.retryCondition(error, attempt);
    }

    // Process test result
    processTestResult(testResult) {
        this.results.executedTests++;
        this.results.testResults.push(testResult);
        this.results.totalDuration += testResult.duration;

        // Update counters
        switch (testResult.status) {
            case 'PASSED':
                this.results.passedTests++;
                this.state.completedTests.push(testResult.testCase.id);
                break;
            case 'FAILED':
                this.results.failedTests++;
                this.state.failedTests.push(testResult.testCase.id);
                break;
            case 'SKIPPED':
                this.results.skippedTests++;
                this.state.skippedTests.push(testResult.testCase.id);
                break;
        }

        // Update success rate
        this.results.successRate = this.results.executedTests > 0 ?
            (this.results.passedTests / this.results.executedTests) * 100 : 0;

        // Update performance metrics
        if (this.configuration.collectMetrics) {
            this.results.performanceMetrics.testExecutionTimes.push({
                testId: testResult.testCase.id,
                duration: testResult.duration,
                status: testResult.status,
                timestamp: new Date()
            });

            // Collect system metrics
            this.results.performanceMetrics.memoryUsage.push({
                timestamp: new Date(),
                ...process.memoryUsage()
            });

            this.results.performanceMetrics.cpuUsage.push({
                timestamp: new Date(),
                ...process.cpuUsage()
            });
        }

        // Add to execution log
        this.results.executionLog.push({
            timestamp: new Date(),
            type: 'TEST_RESULT',
            testId: testResult.testCase.id,
            status: testResult.status,
            duration: testResult.duration,
            message: `Test ${testResult.testCase.name} ${testResult.status.toLowerCase()}`
        });

        this.updateProgress();
    }

    // Update progress
    updateProgress() {
        const completed = this.results.executedTests;
        const total = this.results.totalTests;
        this.state.progress = total > 0 ? (completed / total) * 100 : 0;

        // Trigger progress event
        this.triggerEvent('onExecutionProgress', {
            completed,
            total,
            progress: this.state.progress,
            currentTest: this.state.currentTest
        });
    }

    // Complete execution
    async completeExecution() {
        this.state.status = 'COMPLETED';
        this.state.endTime = new Date();
        this.state.duration = this.state.endTime - this.state.startTime;
        this.results.performanceMetrics.endTime = this.state.endTime;

        // Add completion log entry
        this.results.executionLog.push({
            timestamp: new Date(),
            type: 'EXECUTION_COMPLETE',
            message: `Test execution completed successfully`,
            summary: {
                totalTests: this.results.totalTests,
                passedTests: this.results.passedTests,
                failedTests: this.results.failedTests,
                skippedTests: this.results.skippedTests,
                successRate: this.results.successRate,
                duration: this.state.duration
            }
        });

        // Trigger completion event
        await this.triggerEvent('onExecutionComplete', this.results, this.state);
    }

    // Fail execution
    async failExecution(error) {
        this.state.status = 'FAILED';
        this.state.endTime = new Date();
        this.state.duration = this.state.endTime - this.state.startTime;
        this.results.performanceMetrics.endTime = this.state.endTime;

        // Add failure log entry
        this.results.executionLog.push({
            timestamp: new Date(),
            type: 'EXECUTION_FAILED',
            message: `Test execution failed: ${error.message}`,
            error: {
                message: error.message,
                stack: error.stack
            }
        });

        // Trigger failure event
        await this.triggerEvent('onExecutionComplete', this.results, this.state);
    }

    // Cancel execution
    async cancel() {
        if (this.state.status === 'RUNNING') {
            this.state.status = 'CANCELLED';
            this.state.endTime = new Date();
            this.state.duration = this.state.endTime - this.state.startTime;

            // Add cancellation log entry
            this.results.executionLog.push({
                timestamp: new Date(),
                type: 'EXECUTION_CANCELLED',
                message: 'Test execution was cancelled'
            });
        }
    }

    // Event triggering
    async triggerEvent(eventName, ...args) {
        const handler = this.eventHandlers[eventName];
        if (handler && typeof handler === 'function') {
            try {
                await handler(...args);
            } catch (error) {
                console.warn(`Event handler ${eventName} failed:`, error);
            }
        }
    }

    // Validation
    validate() {
        const issues = [];

        // Basic validation
        if (!this.name || this.name.trim() === '') {
            issues.push('Test execution must have a name');
        }

        // Validate execution type
        const validTypes = ['SEQUENTIAL', 'PARALLEL', 'BATCH'];
        if (!validTypes.includes(this.type)) {
            issues.push(`Execution type must be one of: ${validTypes.join(', ')}`);
        }

        // Validate configuration
        if (this.configuration.maxConcurrentTests < 1) {
            issues.push('Max concurrent tests must be at least 1');
        }

        if (this.configuration.timeout < 1000) {
            issues.push('Timeout must be at least 1000ms');
        }

        // Validate test suites and cases
        if (this.testSuites.length === 0 && this.testCases.length === 0) {
            issues.push('Test execution must have at least one test suite or test case');
        }

        // Validate test suites
        this.testSuites.forEach((suite, index) => {
            try {
                suite.validate();
            } catch (error) {
                issues.push(`Test suite ${index + 1}: ${error.message}`);
            }
        });

        // Validate test cases
        this.testCases.forEach((testCase, index) => {
            try {
                testCase.validate();
            } catch (error) {
                issues.push(`Test case ${index + 1}: ${error.message}`);
            }
        });

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Statistics and information
    getStatistics() {
        const performanceStats = this.calculatePerformanceStatistics();

        return {
            totalTests: this.results.totalTests,
            executedTests: this.results.executedTests,
            passedTests: this.results.passedTests,
            failedTests: this.results.failedTests,
            skippedTests: this.results.skippedTests,
            successRate: this.results.successRate,
            totalDuration: this.state.duration,
            averageTestDuration: this.results.executedTests > 0 ?
                this.results.totalDuration / this.results.executedTests : 0,
            status: this.state.status,
            progress: this.state.progress,
            performance: performanceStats
        };
    }

    // Calculate performance statistics
    calculatePerformanceStatistics() {
        const executionTimes = this.results.performanceMetrics.testExecutionTimes;
        if (executionTimes.length === 0) {
            return {};
        }

        const times = executionTimes.map(t => t.duration);
        const totalTime = times.reduce((sum, time) => sum + time, 0);
        const averageTime = totalTime / times.length;
        const minTime = Math.min(...times);
        const maxTime = Math.max(...times);

        return {
            totalExecutionTime: totalTime,
            averageExecutionTime: averageTime,
            fastestTest: minTime,
            slowestTest: maxTime,
            testCount: executionTimes.length
        };
    }

    // Cloning and serialization
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            type: this.type,
            configuration: this.configuration,
            testSuites: this.testSuites.map(suite => suite.toJSON()),
            testCases: this.testCases.map(testCase => testCase.toJSON()),
            context: this.context,
            state: this.state,
            results: {
                ...this.results,
                testResults: this.results.testResults.map(result => ({
                    testCase: result.testCase.getSummary(),
                    suite: result.suite ? result.suite.getSummary() : null,
                    status: result.status,
                    duration: result.duration,
                    output: result.output,
                    error: result.error,
                    attempt: result.attempt
                }))
            },
            retryConfiguration: this.retryConfiguration,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        const execution = new TestExecutionModel(data);
        return execution;
    }

    // Utility methods
    isReadyForExecution() {
        const validation = this.validate();
        return validation.valid && this.state.status === 'PENDING';
    }

    getEstimatedDuration() {
        const estimatedTimes = this.state.testQueue.map(testInfo => testInfo.estimatedDuration);
        if (this.type === 'PARALLEL') {
            const maxConcurrent = this.configuration.maxConcurrentTests;
            return Math.ceil(estimatedTimes.length / maxConcurrent) * Math.max(...estimatedTimes);
        }
        return estimatedTimes.reduce((sum, time) => sum + time, 0);
    }

    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            type: this.type,
            status: this.state.status,
            progress: this.state.progress,
            totalTests: this.results.totalTests,
            passedTests: this.results.passedTests,
            failedTests: this.results.failedTests,
            skippedTests: this.results.skippedTests,
            estimatedDuration: this.getEstimatedDuration(),
            createdAt: this.metadata.createdAt
        };
    }

    // Event handler management
    on(eventName, handler) {
        this.eventHandlers[eventName] = handler;
    }

    off(eventName) {
        delete this.eventHandlers[eventName];
    }
}