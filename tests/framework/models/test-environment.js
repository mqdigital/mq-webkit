/**
 * Test Environment Model
 * Represents the testing environment configuration
 */

export class TestEnvironmentModel {
    constructor(config = {}) {
        this.id = config.id || `env-${Date.now()}`;
        this.nodeVersion = config.nodeVersion || process.version;
        this.platform = config.platform || process.platform;
        this.arch = config.arch || process.arch;
        this.cliVersion = config.cliVersion || 'unknown';
        this.tempDir = config.tempDir || '/tmp/webkit-cli-test';
        this.cleanupEnabled = config.cleanupEnabled ?? true;
        this.verbose = config.verbose ?? false;
        this.timeout = config.timeout || 30000;
        this.parallel = config.parallel ?? false;
        this.maxRetries = config.maxRetries || 3;

        this.features = {
            templates: config.templates || {},
            modules: config.modules || {},
            commands: config.commands || []
        };

        this.limits = {
            maxConcurrentTests: config.maxConcurrentTests || 5,
            maxTestDuration: config.maxTestDuration || 60000,
            maxMemoryUsage: config.maxMemoryUsage || 512 * 1024 * 1024 // 512MB
        };

        this.network = {
            allowExternal: config.allowExternal ?? false,
            timeout: config.networkTimeout || 10000
        };

        this.security = {
            allowSudo: config.allowSudo ?? false,
            sandboxMode: config.sandboxMode ?? true
        };

        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            description: config.description || 'Default test environment'
        };
    }

    validate() {
        const issues = [];

        // Check Node.js version
        const nodeVersionMatch = this.nodeVersion.match(/v?(\d+)\.(\d+)\.(\d+)/);
        if (nodeVersionMatch) {
            const major = parseInt(nodeVersionMatch[1]);
            if (major < 18) {
                issues.push(`Node.js version ${this.nodeVersion} is below minimum requirement (v18+)`);
            }
        } else {
            issues.push(`Invalid Node.js version format: ${this.nodeVersion}`);
        }

        // Check directory accessibility
        if (!this.tempDir || typeof this.tempDir !== 'string') {
            issues.push('Temporary directory path is required');
        }

        // Check timeout values
        if (this.timeout < 1000) {
            issues.push('Timeout must be at least 1000ms (1 second)');
        }

        if (this.maxTestDuration < 5000) {
            issues.push('Maximum test duration must be at least 5000ms (5 seconds)');
        }

        // Check parallel execution limits
        if (this.parallel && this.maxConcurrentTests < 1) {
            issues.push('Maximum concurrent tests must be at least 1 when parallel execution is enabled');
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }

    getEnvironmentInfo() {
        return {
            nodeVersion: this.nodeVersion,
            platform: this.platform,
            arch: this.arch,
            cliVersion: this.cliVersion,
            tempDir: this.tempDir,
            features: Object.keys(this.features),
            limits: this.limits,
            parallel: this.parallel,
            cleanupEnabled: this.cleanupEnabled
        };
    }

    supportsFeature(feature) {
        return feature in this.features;
    }

    getFeature(feature) {
        return this.features[feature];
    }

    addFeature(name, config) {
        this.features[name] = {
            ...config,
            addedAt: new Date()
        };
    }

    removeFeature(name) {
        delete this.features[name];
    }

    clone() {
        return new TestEnvironmentModel({
            ...this.getEnvironmentInfo(),
            features: JSON.parse(JSON.stringify(this.features)),
            limits: JSON.parse(JSON.stringify(this.limits)),
            network: JSON.parse(JSON.stringify(this.network)),
            security: JSON.parse(JSON.stringify(this.security))
        });
    }

    toJSON() {
        return {
            id: this.id,
            nodeVersion: this.nodeVersion,
            platform: this.platform,
            arch: this.arch,
            cliVersion: this.cliVersion,
            tempDir: this.tempDir,
            cleanupEnabled: this.cleanupEnabled,
            verbose: this.verbose,
            timeout: this.timeout,
            parallel: this.parallel,
            maxRetries: this.maxRetries,
            features: this.features,
            limits: this.limits,
            network: this.network,
            security: this.security,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        return new TestEnvironmentModel(data);
    }
}