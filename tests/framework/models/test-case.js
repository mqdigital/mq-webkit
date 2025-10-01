/**
 * Test Case Model
 * Represents an individual test case with its execution logic and validation
 */

export class TestCaseModel {
    constructor(config = {}) {
        this.id = config.id || `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.name = config.name || 'Untitled Test Case';
        this.description = config.description || '';
        this.version = config.version || '1.0.0';
        this.tags = config.tags || [];
        this.priority = config.priority || 'MEDIUM';
        this.category = config.category || 'GENERAL';
        this.type = config.type || 'AUTOMATED';

        // Test definition
        this.testFunction = config.testFunction;
        this.setupFunction = config.setupFunction;
        this.teardownFunction = config.teardownFunction;
        this.validationFunction = config.validationFunction;

        // Test data and parameters
        this.parameters = config.parameters || {};
        this.expectedResults = config.expectedResults || {};
        this.testData = config.testData || {};

        // Execution configuration
        this.configuration = {
            timeout: config.timeout || 30000,
            retryCount: config.retryCount || 0,
            skip: config.skip ?? false,
            skipReason: config.skipReason || '',
            expectedToFail: config.expectedToFail ?? false,
            ...config.configuration
        };

        // Dependencies and prerequisites
        this.dependencies = config.dependencies || [];
        this.prerequisites = config.prerequisites || [];

        // Assertions and validation rules
        this.assertions = config.assertions || [];
        this.validationRules = config.validationRules || [];

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            lastRunAt: null,
            runCount: 0,
            executionTime: [],
            averageExecutionTime: 0,
            successRate: 0,
            ...config.metadata
        };

        // Results tracking
        this.results = {
            status: 'PENDING',
            lastExecutionTime: 0,
            output: '',
            error: null,
            assertions: [],
            validationResults: [],
            executionLog: [],
            performanceMetrics: {}
        };
    }

    // Test execution
    async execute(context = {}) {
        if (this.configuration.skip) {
            this.results = {
                ...this.results,
                status: 'SKIPPED',
                output: `Test skipped: ${this.configuration.skipReason}`,
                executionLog: [`Test skipped at ${new Date().toISOString()}`]
            };
            return this.results;
        }

        const startTime = Date.now();
        this.results = {
            ...this.results,
            status: 'RUNNING',
            executionLog: [`Test started at ${new Date().toISOString()}`],
            assertions: [],
            validationResults: []
        };

        try {
            // Execute setup function if provided
            if (this.setupFunction) {
                this.results.executionLog.push('Running setup function...');
                await this.setupFunction(context, this.parameters);
                this.results.executionLog.push('Setup function completed');
            }

            // Execute prerequisites
            await this.executePrerequisites(context);

            // Execute main test function
            this.results.executionLog.push('Running test function...');
            const testResult = await this.executeWithTimeout(this.testFunction, context, this.parameters);
            this.results.output = testResult.output || '';
            this.results.executionLog.push('Test function completed');

            // Execute validation function if provided
            if (this.validationFunction) {
                this.results.executionLog.push('Running validation function...');
                const validationResult = await this.validationFunction(testResult, this.expectedResults, context);
                this.results.validationResults = validationResult.results || [];
                this.results.executionLog.push('Validation function completed');
            }

            // Run assertions
            await this.runAssertions(testResult, context);

            // Determine final status
            const finalStatus = this.determineFinalStatus(testResult);
            this.results.status = finalStatus;

        } catch (error) {
            this.results.status = 'FAILED';
            this.results.error = {
                message: error.message,
                stack: error.stack,
                timestamp: new Date().toISOString()
            };
            this.results.executionLog.push(`Test failed: ${error.message}`);
        } finally {
            // Execute teardown function if provided
            try {
                if (this.teardownFunction) {
                    this.results.executionLog.push('Running teardown function...');
                    await this.teardownFunction(context, this.parameters);
                    this.results.executionLog.push('Teardown function completed');
                }
            } catch (teardownError) {
                this.results.executionLog.push(`Teardown failed: ${teardownError.message}`);
            }

            // Update execution metrics
            const executionTime = Date.now() - startTime;
            this.results.lastExecutionTime = executionTime;
            this.metadata.executionTime.push(executionTime);
            this.metadata.averageExecutionTime = this.calculateAverageExecutionTime();
            this.metadata.lastRunAt = new Date();
            this.metadata.runCount = (this.metadata.runCount || 0) + 1;

            // Update performance metrics
            this.results.performanceMetrics = {
                executionTime,
                memoryUsage: process.memoryUsage(),
                cpuUsage: process.cpuUsage()
            };

            this.results.executionLog.push(`Test completed at ${new Date().toISOString()}`);
        }

        return this.results;
    }

    // Helper method for test execution with timeout
    async executeWithTimeout(testFunction, context, parameters) {
        if (!testFunction) {
            throw new Error('Test function is required');
        }

        const timeout = this.configuration.timeout || 30000;

        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                reject(new Error(`Test execution timed out after ${timeout}ms`));
            }, timeout);

            testFunction(context, parameters)
                .then(result => {
                    clearTimeout(timer);
                    resolve(result);
                })
                .catch(error => {
                    clearTimeout(timer);
                    reject(error);
                });
        });
    }

    // Execute prerequisites
    async executePrerequisites(context) {
        for (const prerequisite of this.prerequisites) {
            this.results.executionLog.push(`Executing prerequisite: ${prerequisite.name}`);

            try {
                const prerequisiteResult = await prerequisite.function(context, this.parameters);
                if (!prerequisiteResult.success) {
                    throw new Error(`Prerequisite failed: ${prerequisiteResult.error || 'Unknown error'}`);
                }
                this.results.executionLog.push(`Prerequisite completed: ${prerequisite.name}`);
            } catch (error) {
                this.results.executionLog.push(`Prerequisite failed: ${prerequisite.name} - ${error.message}`);
                throw error;
            }
        }
    }

    // Run assertions
    async runAssertions(testResult, context) {
        for (const assertion of this.assertions) {
            try {
                const assertionResult = await assertion.function(testResult, this.expectedResults, context);
                this.results.assertions.push({
                    assertion: assertion.name,
                    passed: assertionResult.passed,
                    message: assertionResult.message,
                    details: assertionResult.details
                });

                if (!assertionResult.passed) {
                    this.results.executionLog.push(`Assertion failed: ${assertion.name} - ${assertionResult.message}`);
                }
            } catch (error) {
                this.results.assertions.push({
                    assertion: assertion.name,
                    passed: false,
                    message: `Assertion error: ${error.message}`,
                    details: { error: error.stack }
                });
                this.results.executionLog.push(`Assertion error: ${assertion.name} - ${error.message}`);
            }
        }
    }

    // Determine final test status
    determineFinalStatus(testResult) {
        // If test is expected to fail and actually failed, consider it passed
        if (this.configuration.expectedToFail && this.results.error) {
            return 'PASSED';
        }

        // If test is expected to fail but passed, consider it failed
        if (this.configuration.expectedToFail && !this.results.error) {
            return 'FAILED';
        }

        // Check assertions
        const failedAssertions = this.results.assertions.filter(a => !a.passed);
        if (failedAssertions.length > 0) {
            return 'FAILED';
        }

        // Check validation results
        const failedValidations = this.results.validationResults.filter(v => !v.valid);
        if (failedValidations.length > 0) {
            return 'FAILED';
        }

        // If no error and all assertions passed, test passed
        if (!this.results.error) {
            return 'PASSED';
        }

        return 'FAILED';
    }

    // Validation
    validate() {
        const issues = [];

        // Basic validation
        if (!this.id || this.id.trim() === '') {
            issues.push('Test case must have an ID');
        }

        if (!this.name || this.name.trim() === '') {
            issues.push('Test case must have a name');
        }

        if (!this.testFunction) {
            issues.push('Test case must have a test function');
        }

        // Validate priority
        const validPriorities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
        if (!validPriorities.includes(this.priority)) {
            issues.push(`Priority must be one of: ${validPriorities.join(', ')}`);
        }

        // Validate timeout
        if (this.configuration.timeout < 1000) {
            issues.push('Timeout must be at least 1000ms');
        }

        // Validate retry count
        if (this.configuration.retryCount < 0) {
            issues.push('Retry count cannot be negative');
        }

        // Validate skip reason if test is skipped
        if (this.configuration.skip && !this.configuration.skipReason) {
            issues.push('Skip reason is required when test is skipped');
        }

        // Validate assertions
        this.assertions.forEach((assertion, index) => {
            if (!assertion.name) {
                issues.push(`Assertion ${index + 1} must have a name`);
            }
            if (!assertion.function) {
                issues.push(`Assertion ${index + 1} must have a function`);
            }
        });

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Statistics and information
    getStatistics() {
        const passedExecutions = this.metadata.executionTime.length;
        const totalExecutions = this.metadata.runCount || 0;
        const successRate = totalExecutions > 0 ? (passedExecutions / totalExecutions) * 100 : 0;

        return {
            totalExecutions,
            passedExecutions,
            failedExecutions: totalExecutions - passedExecutions,
            successRate,
            averageExecutionTime: this.metadata.averageExecutionTime,
            fastestExecution: Math.min(...this.metadata.executionTime),
            slowestExecution: Math.max(...this.metadata.executionTime),
            lastExecutionTime: this.results.lastExecutionTime,
            status: this.results.status
        };
    }

    // Calculate average execution time
    calculateAverageExecutionTime() {
        if (this.metadata.executionTime.length === 0) {
            return 0;
        }

        const sum = this.metadata.executionTime.reduce((acc, time) => acc + time, 0);
        return sum / this.metadata.executionTime.length;
    }

    // Cloning and serialization
    clone() {
        const cloned = new TestCaseModel({
            id: `${this.id}-clone-${Date.now()}`,
            name: `${this.name} (Clone)`,
            description: this.description,
            version: this.version,
            tags: [...this.tags],
            priority: this.priority,
            category: this.category,
            type: this.type,
            parameters: { ...this.parameters },
            expectedResults: { ...this.expectedResults },
            testData: { ...this.testData },
            configuration: { ...this.configuration },
            dependencies: [...this.dependencies],
            prerequisites: [...this.prerequisites],
            assertions: [...this.assertions],
            validationRules: [...this.validationRules]
        });

        // Note: Functions are not cloned as they can't be serialized
        // The clone will need to have functions set separately

        return cloned;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            version: this.version,
            tags: this.tags,
            priority: this.priority,
            category: this.category,
            type: this.type,
            parameters: this.parameters,
            expectedResults: this.expectedResults,
            testData: this.testData,
            configuration: this.configuration,
            dependencies: this.dependencies,
            prerequisites: this.prerequisites.map(p => ({
                name: p.name,
                description: p.description
            })),
            assertions: this.assertions.map(a => ({
                name: a.name,
                description: a.description
            })),
            validationRules: this.validationRules,
            metadata: this.metadata,
            results: {
                status: this.results.status,
                lastExecutionTime: this.results.lastExecutionTime,
                output: this.results.output,
                error: this.results.error,
                assertions: this.results.assertions,
                validationResults: this.results.validationResults,
                executionLog: this.results.executionLog,
                performanceMetrics: this.results.performanceMetrics
            }
        };
    }

    static fromJSON(data) {
        const testCase = new TestCaseModel(data);
        return testCase;
    }

    // Execution preparation
    prepareForExecution() {
        const validation = this.validate();
        if (!validation.valid) {
            throw new Error(`Test case validation failed: ${validation.issues.join(', ')}`);
        }

        // Reset results
        this.results = {
            status: 'PENDING',
            lastExecutionTime: 0,
            output: '',
            error: null,
            assertions: [],
            validationResults: [],
            executionLog: [],
            performanceMetrics: {}
        };

        return {
            testCase: this,
            validation
        };
    }

    // Utility methods
    hasTag(tag) {
        return this.tags.includes(tag);
    }

    addTag(tag) {
        if (!this.tags.includes(tag)) {
            this.tags.push(tag);
        }
    }

    removeTag(tag) {
        const index = this.tags.indexOf(tag);
        if (index > -1) {
            this.tags.splice(index, 1);
        }
    }

    getTags() {
        return [...this.tags];
    }

    isReadyForExecution() {
        const validation = this.validate();
        return validation.valid && this.testFunction !== undefined;
    }

    getEstimatedDuration() {
        if (this.metadata.averageExecutionTime > 0) {
            return this.metadata.averageExecutionTime;
        }
        return this.configuration.timeout || 30000;
    }

    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            category: this.category,
            priority: this.priority,
            type: this.type,
            tags: this.tags,
            status: this.results.status,
            lastRunAt: this.metadata.lastRunAt,
            estimatedDuration: this.getEstimatedDuration(),
            successRate: this.getStatistics().successRate
        };
    }

    // Assertion management
    addAssertion(name, assertionFunction, description = '') {
        this.assertions.push({
            name,
            function: assertionFunction,
            description
        });
    }

    removeAssertion(name) {
        this.assertions = this.assertions.filter(a => a.name !== name);
    }

    getAssertion(name) {
        return this.assertions.find(a => a.name === name);
    }

    // Validation rule management
    addValidationRule(rule) {
        this.validationRules.push(rule);
    }

    removeValidationRule(ruleName) {
        this.validationRules = this.validationRules.filter(r => r.name !== ruleName);
    }

    getValidationRule(ruleName) {
        return this.validationRules.find(r => r.name === ruleName);
    }

    // Prerequisite management
    addPrerequisite(name, prerequisiteFunction, description = '') {
        this.prerequisites.push({
            name,
            function: prerequisiteFunction,
            description
        });
    }

    removePrerequisite(name) {
        this.prerequisites = this.prerequisites.filter(p => p.name !== name);
    }

    getPrerequisite(name) {
        return this.prerequisites.find(p => p.name === name);
    }
}