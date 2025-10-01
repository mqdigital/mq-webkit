/**
 * Test Suite Model
 * Represents a collection of test cases that can be executed together
 */

export class TestSuiteModel {
    constructor(config = {}) {
        this.id = config.id || `suite-${Date.now()}`;
        this.name = config.name || 'Untitled Test Suite';
        this.description = config.description || '';
        this.version = config.version || '1.0.0';
        this.tags = config.tags || [];
        this.priority = config.priority || 'MEDIUM';
        this.category = config.category || 'GENERAL';

        // Test cases
        this.testCases = config.testCases || [];
        this.testCaseIds = new Set();

        // Suite configuration
        this.configuration = {
            parallel: config.parallel ?? false,
            timeout: config.timeout || 30000,
            retryCount: config.retryCount || 0,
            stopOnFailure: config.stopOnFailure ?? false,
            verbose: config.verbose ?? false,
            ...config.configuration
        };

        // Execution context
        this.context = {
            workingDirectory: config.workingDirectory || process.cwd(),
            environment: config.environment || 'test',
            testData: config.testData || {},
            beforeAll: config.beforeAll,
            afterAll: config.afterAll,
            beforeEach: config.beforeEach,
            afterEach: config.afterEach,
            ...config.context
        };

        // Dependencies and requirements
        this.dependencies = config.dependencies || [];
        this.requirements = config.requirements || [];

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            lastRunAt: null,
            runCount: 0,
            ...config.metadata
        };

        // Results tracking
        this.results = {
            totalTests: 0,
            passedTests: 0,
            failedTests: 0,
            skippedTests: 0,
            duration: 0,
            successRate: 0,
            lastRunResults: null
        };
    }

    // Test case management
    addTestCase(testCase) {
        if (!testCase.id) {
            throw new Error('Test case must have an ID');
        }

        if (this.testCaseIds.has(testCase.id)) {
            throw new Error(`Test case with ID '${testCase.id}' already exists in suite`);
        }

        this.testCases.push(testCase);
        this.testCaseIds.add(testCase.id);
        this.results.totalTests = this.testCases.length;

        return testCase;
    }

    removeTestCase(testCaseId) {
        const index = this.testCases.findIndex(tc => tc.id === testCaseId);
        if (index === -1) {
            throw new Error(`Test case with ID '${testCaseId}' not found in suite`);
        }

        this.testCases.splice(index, 1);
        this.testCaseIds.delete(testCaseId);
        this.results.totalTests = this.testCases.length;
    }

    getTestCase(testCaseId) {
        return this.testCases.find(tc => tc.id === testCaseId);
    }

    getAllTestCases() {
        return [...this.testCases];
    }

    getTestCasesByCategory(category) {
        return this.testCases.filter(tc => tc.category === category);
    }

    getTestCasesByPriority(priority) {
        return this.testCases.filter(tc => tc.priority === priority);
    }

    getTestCasesByTag(tag) {
        return this.testCases.filter(tc => tc.tags?.includes(tag));
    }

    // Configuration management
    updateConfiguration(newConfig) {
        this.configuration = {
            ...this.configuration,
            ...newConfig
        };
        this.metadata.lastModified = new Date();
    }

    // Context management
    updateContext(newContext) {
        this.context = {
            ...this.context,
            ...newContext
        };
        this.metadata.lastModified = new Date();
    }

    // Dependency management
    addDependency(dependency) {
        if (!this.dependencies.includes(dependency)) {
            this.dependencies.push(dependency);
            this.metadata.lastModified = new Date();
        }
    }

    removeDependency(dependency) {
        const index = this.dependencies.indexOf(dependency);
        if (index > -1) {
            this.dependencies.splice(index, 1);
            this.metadata.lastModified = new Date();
        }
    }

    // Validation
    validate() {
        const issues = [];

        // Basic validation
        if (!this.name || this.name.trim() === '') {
            issues.push('Test suite must have a name');
        }

        if (this.testCases.length === 0) {
            issues.push('Test suite must contain at least one test case');
        }

        // Validate test cases
        this.testCases.forEach((testCase, index) => {
            try {
                testCase.validate();
            } catch (error) {
                issues.push(`Test case ${index + 1} (${testCase.id}): ${error.message}`);
            }
        });

        // Validate configuration
        if (this.configuration.timeout < 1000) {
            issues.push('Timeout must be at least 1000ms');
        }

        if (this.configuration.retryCount < 0) {
            issues.push('Retry count cannot be negative');
        }

        // Validate dependencies
        this.dependencies.forEach((dependency, index) => {
            if (!dependency.name || !dependency.version) {
                issues.push(`Dependency ${index + 1} must have name and version`);
            }
        });

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Statistics and information
    getStatistics() {
        const stats = {
            totalTestCases: this.testCases.length,
            categories: {},
            priorities: {},
            tags: {},
            estimatedDuration: 0,
            complexity: 'LOW'
        };

        // Analyze test cases
        this.testCases.forEach(testCase => {
            // Categories
            if (!stats.categories[testCase.category]) {
                stats.categories[testCase.category] = 0;
            }
            stats.categories[testCase.category]++;

            // Priorities
            if (!stats.priorities[testCase.priority]) {
                stats.priorities[testCase.priority] = 0;
            }
            stats.priorities[testCase.priority]++;

            // Tags
            if (testCase.tags) {
                testCase.tags.forEach(tag => {
                    if (!stats.tags[tag]) {
                        stats.tags[tag] = 0;
                    }
                    stats.tags[tag]++;
                });
            }

            // Estimated duration
            stats.estimatedDuration += testCase.estimatedDuration || 5000;
        });

        // Determine complexity
        if (stats.totalTestCases > 50) {
            stats.complexity = 'HIGH';
        } else if (stats.totalTestCases > 20) {
            stats.complexity = 'MEDIUM';
        }

        return stats;
    }

    // Cloning and serialization
    clone() {
        const cloned = new TestSuiteModel({
            id: `${this.id}-clone-${Date.now()}`,
            name: `${this.name} (Clone)`,
            description: this.description,
            version: this.version,
            tags: [...this.tags],
            priority: this.priority,
            category: this.category,
            testCases: this.testCases.map(tc => tc.clone()),
            configuration: { ...this.configuration },
            context: { ...this.context },
            dependencies: [...this.dependencies],
            requirements: [...this.requirements]
        });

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
            testCases: this.testCases.map(tc => tc.toJSON()),
            configuration: this.configuration,
            context: {
                ...this.context,
                beforeAll: undefined,
                afterAll: undefined,
                beforeEach: undefined,
                afterEach: undefined
            },
            dependencies: this.dependencies,
            requirements: this.requirements,
            metadata: this.metadata,
            results: this.results
        };
    }

    static fromJSON(data) {
        const suite = new TestSuiteModel(data);

        // Restore test cases
        suite.testCases = data.testCases.map(tcData => {
            // This assumes TestCaseModel has a fromJSON method
            // For now, we'll create a basic test case object
            return {
                ...tcData,
                validate: () => {},
                clone: () => ({ ...tcData }),
                toJSON: () => tcData
            };
        });

        // Restore test case IDs
        suite.testCaseIds = new Set(suite.testCases.map(tc => tc.id));

        return suite;
    }

    // Execution preparation
    prepareForExecution() {
        const validation = this.validate();
        if (!validation.valid) {
            throw new Error(`Test suite validation failed: ${validation.issues.join(', ')}`);
        }

        // Reset results
        this.results = {
            totalTests: this.testCases.length,
            passedTests: 0,
            failedTests: 0,
            skippedTests: 0,
            duration: 0,
            successRate: 0,
            lastRunResults: null
        };

        // Prepare test cases
        this.testCases.forEach(testCase => {
            testCase.prepareForExecution();
        });

        return {
            suite: this,
            validation,
            estimatedDuration: this.getStatistics().estimatedDuration
        };
    }

    // Update results after execution
    updateResults(executionResults) {
        this.results = {
            totalTests: executionResults.total || this.testCases.length,
            passedTests: executionResults.passed || 0,
            failedTests: executionResults.failed || 0,
            skippedTests: executionResults.skipped || 0,
            duration: executionResults.duration || 0,
            successRate: executionResults.successRate || 0,
            lastRunResults: executionResults
        };

        this.metadata.lastRunAt = new Date();
        this.metadata.runCount = (this.metadata.runCount || 0) + 1;
        this.metadata.lastModified = new Date();
    }

    // Utility methods
    hasTag(tag) {
        return this.tags.includes(tag);
    }

    addTag(tag) {
        if (!this.tags.includes(tag)) {
            this.tags.push(tag);
            this.metadata.lastModified = new Date();
        }
    }

    removeTag(tag) {
        const index = this.tags.indexOf(tag);
        if (index > -1) {
            this.tags.splice(index, 1);
            this.metadata.lastModified = new Date();
        }
    }

    getTags() {
        return [...this.tags];
    }

    isReadyForExecution() {
        const validation = this.validate();
        return validation.valid;
    }

    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            testCount: this.testCases.length,
            category: this.category,
            priority: this.priority,
            tags: this.tags,
            lastRunAt: this.metadata.lastRunAt,
            successRate: this.results.successRate,
            estimatedDuration: this.getStatistics().estimatedDuration
        };
    }
}