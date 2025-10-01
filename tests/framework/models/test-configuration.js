/**
 * Test Configuration Model
 * Manages configuration settings for test execution environments and behaviors
 */

export class TestConfigurationModel {
    constructor(config = {}) {
        this.id = config.id || `config-${Date.now()}`;
        this.name = config.name || 'Test Configuration';
        this.description = config.description || '';
        this.version = config.version || '1.0.0';
        this.environment = config.environment || 'development';
        this.profile = config.profile || 'default';

        // Execution settings
        this.execution = {
            timeout: config.timeout || 30000,
            retryCount: config.retryCount || 0,
            retryDelay: config.retryDelay || 1000,
            maxConcurrentTests: config.maxConcurrentTests || 5,
            stopOnFailure: config.stopOnFailure ?? false,
            failFast: config.failFast ?? false,
            bail: config.bail ?? false,
            ...config.execution
        };

        // Output and reporting settings
        this.output = {
            verbose: config.verbose ?? false,
            silent: config.silent ?? false,
            color: config.color ?? true,
            progress: config.progress ?? true,
            timestamps: config.timestamps ?? false,
            logLevel: config.logLevel || 'info', // debug, info, warn, error
            outputFormat: config.outputFormat || 'text', // text, json, xml, html
            reportDirectory: config.reportDirectory || './reports',
            ...config.output
        };

        // Environment settings
        this.environmentConfig = {
            workingDirectory: config.workingDirectory || process.cwd(),
            tempDirectory: config.tempDirectory || '/tmp',
            nodeEnvironment: config.nodeEnvironment || 'test',
            cleanupAfterTests: config.cleanupAfterTests ?? true,
            preserveTestArtifacts: config.preserveTestArtifacts ?? false,
            ...config.environmentConfig
        };

        // Test discovery settings
        this.discovery = {
            testPattern: config.testPattern || '**/*.test.js',
            excludePattern: config.excludePattern || '**/node_modules/**',
            recursive: config.recursive ?? true,
            maxDepth: config.maxDepth || 10,
            includeDisabledTests: config.includeDisabledTests ?? false,
            ...config.discovery
        };

        // Coverage settings
        this.coverage = {
            enabled: config.coverageEnabled ?? false,
            reporter: config.coverageReporter || 'text',
            directory: config.coverageDirectory || './coverage',
            watermarks: {
                statements: config.coverageStatements || [70, 90],
                branches: config.coverageBranches || [70, 90],
                functions: config.coverageFunctions || [70, 90],
                lines: config.coverageLines || [70, 90],
                ...config.coverageWatermarks
            },
            exclude: config.coverageExclude || [
                '**/node_modules/**',
                '**/test/**',
                '**/tests/**',
                '**/*.test.js',
                '**/*.spec.js'
            ],
            ...config.coverage
        };

        // Performance settings
        this.performance = {
            enabled: config.performanceEnabled ?? false,
            metrics: config.performanceMetrics || ['memory', 'cpu', 'time'],
            samplingInterval: config.performanceSamplingInterval || 1000,
            reportFormat: config.performanceReportFormat || 'json',
            thresholds: {
                memory: config.performanceMemoryThreshold || 512 * 1024 * 1024, // 512MB
                cpu: config.performanceCpuThreshold || 80, // 80%
                time: config.performanceTimeThreshold || 30000, // 30s
                ...config.performanceThresholds
            },
            ...config.performance
        };

        // Parallel execution settings
        this.parallel = {
            enabled: config.parallelEnabled ?? false,
            maxWorkers: config.maxWorkers || undefined,
            workerMemoryLimit: config.workerMemoryLimit || 512,
            workerRetryCount: config.workerRetryCount || 3,
            isolation: config.workerIsolation ?? true,
            ...config.parallel
        };

        // Browser testing settings (if applicable)
        this.browser = {
            enabled: config.browserEnabled ?? false,
            type: config.browserType || 'chromium', // chromium, firefox, webkit
            headless: config.headless ?? true,
            slowMo: config.slowMo || 0,
            viewport: config.viewport || { width: 1280, height: 720 },
            userAgent: config.userAgent || undefined,
            launchOptions: config.launchOptions || {},
            ...config.browser
        };

        // Integration testing settings
        this.integration = {
            enabled: config.integrationEnabled ?? false,
            services: config.integrationServices || [],
            databases: config.integrationDatabases || [],
            externalDependencies: config.externalDependencies || [],
            setupTimeout: config.setupTimeout || 30000,
            teardownTimeout: config.teardownTimeout || 30000,
            ...config.integration
        };

        // Mock and stub settings
        this.mocking = {
            enabled: config.mockingEnabled ?? false,
            autoRestore: config.autoRestore ?? true,
            mockPatterns: config.mockPatterns || [],
            stubPatterns: config.stubPatterns || [],
            spyPatterns: config.spyPatterns || [],
            ...config.mocking
        };

        // Assertion settings
        this.assertions = {
            timeout: config.assertionTimeout || 5000,
            throwOnExpected: config.throwOnExpected ?? true,
            includeStack: config.includeStack ?? true,
            diff: config.diff ?? true,
            ...config.assertions
        };

        // Plugin configuration
        this.plugins = config.plugins || [];

        // Environment variables
        this.environmentVariables = {
            NODE_ENV: this.environmentConfig.nodeEnvironment,
            ...config.environmentVariables
        };

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            version: this.version,
            tags: config.tags || [],
            ...config.metadata
        };

        // Validation schema (for configuration validation)
        this.validationSchema = config.validationSchema || this.getDefaultValidationSchema();
    }

    // Get default validation schema
    getDefaultValidationSchema() {
        return {
            required: ['name', 'environment'],
            types: {
                execution: 'object',
                output: 'object',
                environmentConfig: 'object',
                discovery: 'object',
                coverage: 'object',
                performance: 'object',
                parallel: 'object',
                browser: 'object',
                integration: 'object',
                mocking: 'object',
                assertions: 'object'
            },
            ranges: {
                'execution.timeout': { min: 1000, max: 300000 },
                'execution.retryCount': { min: 0, max: 10 },
                'execution.maxConcurrentTests': { min: 1, max: 100 },
                'performance.samplingInterval': { min: 100, max: 60000 },
                'performance.thresholds.memory': { min: 0 },
                'performance.thresholds.cpu': { min: 0, max: 100 },
                'assertions.timeout': { min: 100, max: 60000 }
            }
        };
    }

    // Validation
    validate() {
        const issues = [];

        // Basic validation
        if (!this.name || this.name.trim() === '') {
            issues.push('Configuration must have a name');
        }

        if (!this.environment || this.environment.trim() === '') {
            issues.push('Configuration must specify an environment');
        }

        // Validate execution settings
        if (this.execution.timeout < 1000) {
            issues.push('Execution timeout must be at least 1000ms');
        }

        if (this.execution.retryCount < 0) {
            issues.push('Retry count cannot be negative');
        }

        if (this.execution.maxConcurrentTests < 1) {
            issues.push('Max concurrent tests must be at least 1');
        }

        // Validate discovery settings
        if (!this.discovery.testPattern || this.discovery.testPattern.trim() === '') {
            issues.push('Test pattern is required');
        }

        // Validate coverage settings
        if (this.coverage.enabled) {
            if (!this.coverage.reporter || this.coverage.reporter.trim() === '') {
                issues.push('Coverage reporter is required when coverage is enabled');
            }
        }

        // Validate performance settings
        if (this.performance.enabled) {
            if (this.performance.metrics.length === 0) {
                issues.push('At least one performance metric must be specified');
            }
        }

        // Validate parallel settings
        if (this.parallel.enabled) {
            if (this.parallel.maxWorkers !== undefined && this.parallel.maxWorkers < 1) {
                issues.push('Max workers must be at least 1');
            }
        }

        // Validate browser settings
        if (this.browser.enabled) {
            const validBrowserTypes = ['chromium', 'firefox', 'webkit'];
            if (!validBrowserTypes.includes(this.browser.type)) {
                issues.push(`Browser type must be one of: ${validBrowserTypes.join(', ')}`);
            }
        }

        // Validate integration settings
        if (this.integration.enabled) {
            if (this.integration.setupTimeout < 1000) {
                issues.push('Integration setup timeout must be at least 1000ms');
            }
            if (this.integration.teardownTimeout < 1000) {
                issues.push('Integration teardown timeout must be at least 1000ms');
            }
        }

        // Validate assertion settings
        if (this.assertions.timeout < 100) {
            issues.push('Assertion timeout must be at least 100ms');
        }

        // Validate environment variables
        for (const [key, value] of Object.entries(this.environmentVariables)) {
            if (typeof value === 'string' && value.trim() === '') {
                issues.push(`Environment variable ${key} cannot be empty`);
            }
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Environment-specific configuration
    getEnvironmentConfig(environment) {
        const envConfig = this.clone();
        envConfig.environment = environment;
        envConfig.environmentConfig.nodeEnvironment = environment;
        envConfig.environmentVariables.NODE_ENV = environment;
        return envConfig;
    }

    // Profile-based configuration
    getProfileConfig(profile) {
        const profiles = {
            'development': {
                execution: { timeout: 60000, verbose: true },
                output: { verbose: true, logLevel: 'debug' },
                coverage: { enabled: false },
                performance: { enabled: false }
            },
            'testing': {
                execution: { timeout: 30000, retryCount: 1 },
                output: { verbose: false, logLevel: 'info' },
                coverage: { enabled: true },
                performance: { enabled: true }
            },
            'production': {
                execution: { timeout: 15000, retryCount: 0, stopOnFailure: true },
                output: { verbose: false, logLevel: 'warn' },
                coverage: { enabled: true },
                performance: { enabled: true }
            },
            'ci': {
                execution: { timeout: 45000, maxConcurrentTests: 2 },
                output: { format: 'json', verbose: false },
                coverage: { enabled: true },
                parallel: { enabled: true, maxWorkers: 4 }
            }
        };

        const profileConfig = profiles[profile] || {};
        const mergedConfig = this.clone();

        // Merge profile configuration
        Object.assign(mergedConfig.execution, profileConfig.execution || {});
        Object.assign(mergedConfig.output, profileConfig.output || {});
        Object.assign(mergedConfig.coverage, profileConfig.coverage || {});
        Object.assign(mergedConfig.performance, profileConfig.performance || {});
        Object.assign(mergedConfig.parallel, profileConfig.parallel || {});

        mergedConfig.profile = profile;
        return mergedConfig;
    }

    // Configuration merging
    merge(otherConfig) {
        const merged = this.clone();

        // Deep merge logic
        const deepMerge = (target, source) => {
            for (const key in source) {
                if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                    target[key] = target[key] || {};
                    deepMerge(target[key], source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        };

        deepMerge(merged.execution, otherConfig.execution || {});
        deepMerge(merged.output, otherConfig.output || {});
        deepMerge(merged.environmentConfig, otherConfig.environmentConfig || {});
        deepMerge(merged.discovery, otherConfig.discovery || {});
        deepMerge(merged.coverage, otherConfig.coverage || {});
        deepMerge(merged.performance, otherConfig.performance || {});
        deepMerge(merged.parallel, otherConfig.parallel || {});
        deepMerge(merged.browser, otherConfig.browser || {});
        deepMerge(merged.integration, otherConfig.integration || {});
        deepMerge(merged.mocking, otherConfig.mocking || {});
        deepMerge(merged.assertions, otherConfig.assertions || {});

        Object.assign(merged.environmentVariables, otherConfig.environmentVariables || {});

        merged.metadata.lastModified = new Date();
        return merged;
    }

    // Utility methods
    isCoverageEnabled() {
        return this.coverage.enabled;
    }

    isPerformanceEnabled() {
        return this.performance.enabled;
    }

    isParallelEnabled() {
        return this.parallel.enabled;
    }

    isBrowserTestingEnabled() {
        return this.browser.enabled;
    }

    isIntegrationEnabled() {
        return this.integration.enabled;
    }

    getTimeout() {
        return this.execution.timeout;
    }

    getRetryCount() {
        return this.execution.retryCount;
    }

    getMaxConcurrentTests() {
        return this.execution.maxConcurrentTests;
    }

    getLogLevel() {
        return this.output.logLevel;
    }

    getWorkingDirectory() {
        return this.environmentConfig.workingDirectory;
    }

    getTempDirectory() {
        return this.environmentConfig.tempDirectory;
    }

    // Cloning and serialization
    clone() {
        return new TestConfigurationModel({
            id: `${this.id}-clone-${Date.now()}`,
            name: `${this.name} (Clone)`,
            description: this.description,
            version: this.version,
            environment: this.environment,
            profile: this.profile,
            execution: { ...this.execution },
            output: { ...this.output },
            environmentConfig: { ...this.environmentConfig },
            discovery: { ...this.discovery },
            coverage: { ...this.coverage },
            performance: { ...this.performance },
            parallel: { ...this.parallel },
            browser: { ...this.browser },
            integration: { ...this.integration },
            mocking: { ...this.mocking },
            assertions: { ...this.assertions },
            plugins: [...this.plugins],
            environmentVariables: { ...this.environmentVariables },
            tags: [...this.metadata.tags]
        });
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            version: this.version,
            environment: this.environment,
            profile: this.profile,
            execution: this.execution,
            output: this.output,
            environmentConfig: this.environmentConfig,
            discovery: this.discovery,
            coverage: this.coverage,
            performance: this.performance,
            parallel: this.parallel,
            browser: this.browser,
            integration: this.integration,
            mocking: this.mocking,
            assertions: this.assertions,
            plugins: this.plugins,
            environmentVariables: this.environmentVariables,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        return new TestConfigurationModel(data);
    }

    // Configuration presets
    static getPreset(presetName) {
        const presets = {
            'quick': {
                execution: { timeout: 15000, retryCount: 0 },
                output: { verbose: false, progress: true },
                coverage: { enabled: false },
                performance: { enabled: false }
            },
            'comprehensive': {
                execution: { timeout: 60000, retryCount: 2 },
                output: { verbose: true, progress: true, logLevel: 'debug' },
                coverage: { enabled: true, reporter: 'lcov' },
                performance: { enabled: true, metrics: ['memory', 'cpu', 'time'] },
                parallel: { enabled: true, maxWorkers: 4 }
            },
            'minimal': {
                execution: { timeout: 10000, retryCount: 0 },
                output: { verbose: false, progress: false },
                coverage: { enabled: false },
                performance: { enabled: false }
            },
            'debug': {
                execution: { timeout: 120000, retryCount: 0 },
                output: { verbose: true, logLevel: 'debug', timestamps: true },
                coverage: { enabled: false },
                performance: { enabled: true, metrics: ['memory', 'cpu', 'time'] }
            }
        };

        return presets[presetName] || null;
    }

    // Configuration validation against schema
    validateAgainstSchema(schema = this.validationSchema) {
        const issues = [];

        // Check required fields
        if (schema.required) {
            for (const field of schema.required) {
                if (!this[field]) {
                    issues.push(`Required field '${field}' is missing`);
                }
            }
        }

        // Check types
        if (schema.types) {
            for (const [field, expectedType] of Object.entries(schema.types)) {
                if (this[field] && typeof this[field] !== expectedType) {
                    issues.push(`Field '${field}' should be of type ${expectedType}`);
                }
            }
        }

        // Check ranges
        if (schema.ranges) {
            for (const [field, range] of Object.entries(schema.ranges)) {
                const value = this.getNestedValue(field);
                if (value !== undefined) {
                    if (range.min !== undefined && value < range.min) {
                        issues.push(`Field '${field}' should be at least ${range.min}`);
                    }
                    if (range.max !== undefined && value > range.max) {
                        issues.push(`Field '${field}' should be at most ${range.max}`);
                    }
                }
            }
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Helper to get nested values
    getNestedValue(path) {
        return path.split('.').reduce((obj, key) => obj && obj[key], this);
    }

    // Get summary
    getSummary() {
        return {
            id: this.id,
            name: this.name,
            environment: this.environment,
            profile: this.profile,
            coverageEnabled: this.isCoverageEnabled(),
            performanceEnabled: this.isPerformanceEnabled(),
            parallelEnabled: this.isParallelEnabled(),
            browserTestingEnabled: this.isBrowserTestingEnabled(),
            integrationEnabled: this.isIntegrationEnabled(),
            timeout: this.getTimeout(),
            maxConcurrentTests: this.getMaxConcurrentTests(),
            createdAt: this.metadata.createdAt
        };
    }
}