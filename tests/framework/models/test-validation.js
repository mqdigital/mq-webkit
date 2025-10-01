/**
 * Test Validation Model
 * Manages validation rules and validation result processing for tests
 */

export class TestValidationModel {
    constructor(config = {}) {
        this.id = config.id || `validation-${Date.now()}`;
        this.name = config.name || 'Test Validation';
        this.description = config.description || '';

        // Validation rules
        this.rules = config.rules || [];
        this.validators = config.validators || {};

        // Validation configuration
        this.configuration = {
            strictMode: config.strictMode ?? false,
            failFast: config.failFast ?? false,
            maxErrors: config.maxErrors || 10,
            includeStackTrace: config.includeStackTrace ?? true,
            ...config.configuration
        };

        // Custom validators
        this.customValidators = config.customValidators || {};

        // Validation result tracking
        this.results = {
            totalValidations: 0,
            passedValidations: 0,
            failedValidations: 0,
            skippedValidations: 0,
            errors: [],
            warnings: [],
            validationResults: []
        };

        // Metadata
        this.metadata = {
            createdAt: new Date(),
            createdBy: config.createdBy || 'WebKit CLI Test Framework',
            lastModified: new Date(),
            ...config.metadata
        };
    }

    // Built-in validators
    getBuiltInValidators() {
        return {
            // Type validators
            type: {
                string: (value) => typeof value === 'string',
                number: (value) => typeof value === 'number' && !isNaN(value),
                boolean: (value) => typeof value === 'boolean',
                object: (value) => typeof value === 'object' && value !== null,
                array: (value) => Array.isArray(value),
                function: (value) => typeof value === 'function',
                undefined: (value) => value === undefined,
                null: (value) => value === null
            },

            // Format validators
            format: {
                email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
                url: (value) => {
                    try {
                        new URL(value);
                        return true;
                    } catch {
                        return false;
                    }
                },
                uuid: (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value),
                json: (value) => {
                    try {
                        JSON.parse(value);
                        return true;
                    } catch {
                        return false;
                    }
                },
                base64: (value) => /^[A-Za-z0-9+/]*={0,2}$/.test(value),
                hex: (value) => /^[0-9a-fA-F]+$/.test(value),
                alphanumeric: (value) => /^[a-zA-Z0-9]+$/.test(value),
                alpha: (value) => /^[a-zA-Z]+$/.test(value),
                numeric: (value) => /^-?\d+$/.test(value),
                float: (value) => /^-?\d+\.\d+$/.test(value)
            },

            // Range validators
            range: {
                min: (value, min) => value >= min,
                max: (value, max) => value <= max,
                between: (value, min, max) => value >= min && value <= max,
                length: (value, length) => value.length === length,
                minLength: (value, minLength) => value.length >= minLength,
                maxLength: (value, maxLength) => value.length <= maxLength,
                betweenLength: (value, minLength, maxLength) => value.length >= minLength && value.length <= maxLength
            },

            // Content validators
            content: {
                contains: (value, substring) => value.includes(substring),
                startsWith: (value, prefix) => value.startsWith(prefix),
                endsWith: (value, suffix) => value.endsWith(suffix),
                matches: (value, pattern) => new RegExp(pattern).test(value),
                empty: (value) => value === '' || value === null || value === undefined,
                notEmpty: (value) => value !== '' && value !== null && value !== undefined,
                whitespace: (value) => /^\s*$/.test(value),
                noWhitespace: (value) => !/\s/.test(value)
            },

            // Array validators
            array: {
                includes: (value, item) => Array.isArray(value) && value.includes(item),
                excludes: (value, item) => Array.isArray(value) && !value.includes(item),
                every: (value, predicate) => Array.isArray(value) && value.every(predicate),
                some: (value, predicate) => Array.isArray(value) && value.some(predicate),
                size: (value, size) => Array.isArray(value) && value.length === size,
                minSize: (value, minSize) => Array.isArray(value) && value.length >= minSize,
                maxSize: (value, maxSize) => Array.isArray(value) && value.length <= maxSize
            },

            // Object validators
            object: {
                hasKey: (value, key) => typeof value === 'object' && value !== null && key in value,
                hasKeys: (value, keys) => typeof value === 'object' && value !== null && keys.every(k => k in value),
                shape: (value, shape) => {
                    if (typeof value !== 'object' || value === null) return false;
                    return Object.keys(shape).every(key => {
                        const validator = shape[key];
                        return validator(value[key]);
                    });
                }
            },

            // Numeric validators
            numeric: {
                positive: (value) => value > 0,
                negative: (value) => value < 0,
                nonNegative: (value) => value >= 0,
                nonPositive: (value) => value <= 0,
                integer: (value) => Number.isInteger(value),
                finite: (value) => Number.isFinite(value),
                safeInteger: (value) => Number.isSafeInteger(value)
            },

            // Date validators
            date: {
                past: (value) => new Date(value) < new Date(),
                future: (value) => new Date(value) > new Date(),
                today: (value) => {
                    const date = new Date(value);
                    const today = new Date();
                    return date.toDateString() === today.toDateString();
                },
                before: (value, date) => new Date(value) < new Date(date),
                after: (value, date) => new Date(value) > new Date(date),
                between: (value, startDate, endDate) => {
                    const date = new Date(value);
                    return date >= new Date(startDate) && date <= new Date(endDate);
                }
            }
        };
    }

    // Add validation rule
    addRule(rule) {
        const validationRule = {
            id: rule.id || `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: rule.name || 'Unnamed Rule',
            description: rule.description || '',
            field: rule.field,
            validator: rule.validator,
            params: rule.params || [],
            required: rule.required ?? false,
            message: rule.message || `Validation failed for field: ${rule.field}`,
            severity: rule.severity || 'error', // error, warning, info
            condition: rule.condition, // Optional condition to apply validation
            ...rule
        };

        this.rules.push(validationRule);
        this.metadata.lastModified = new Date();
        return validationRule;
    }

    // Remove validation rule
    removeRule(ruleId) {
        const index = this.rules.findIndex(r => r.id === ruleId);
        if (index > -1) {
            this.rules.splice(index, 1);
            this.metadata.lastModified = new Date();
            return true;
        }
        return false;
    }

    // Get validation rule
    getRule(ruleId) {
        return this.rules.find(r => r.id === ruleId);
    }

    // Add custom validator
    addValidator(name, validatorFunction, description = '') {
        this.customValidators[name] = {
            function: validatorFunction,
            description
        };
        this.metadata.lastModified = new Date();
    }

    // Remove custom validator
    removeValidator(name) {
        delete this.customValidators[name];
        this.metadata.lastModified = new Date();
    }

    // Get validator function
    getValidator(validatorName) {
        // Check custom validators first
        if (this.customValidators[validatorName]) {
            return this.customValidators[validatorName].function;
        }

        // Check built-in validators
        const validators = this.getBuiltInValidators();
        for (const category of Object.values(validators)) {
            if (category[validatorName]) {
                return category[validatorName];
            }
        }

        throw new Error(`Validator '${validatorName}' not found`);
    }

    // Validate data against rules
    validate(data, context = {}) {
        // Reset results
        this.results = {
            totalValidations: 0,
            passedValidations: 0,
            failedValidations: 0,
            skippedValidations: 0,
            errors: [],
            warnings: [],
            validationResults: []
        };

        const validationResults = [];

        for (const rule of this.rules) {
            this.results.totalValidations++;

            try {
                // Check if rule should be applied
                if (rule.condition && !rule.condition(data, context)) {
                    this.results.skippedValidations++;
                    continue;
                }

                // Get field value
                const fieldValue = this.getNestedValue(data, rule.field);

                // Skip validation if field is not required and value is empty
                if (!rule.required && this.isEmpty(fieldValue)) {
                    this.results.skippedValidations++;
                    continue;
                }

                // Get validator function
                const validator = typeof rule.validator === 'function' ?
                    rule.validator : this.getValidator(rule.validator);

                // Execute validation
                const isValid = validator(fieldValue, ...rule.params);

                const validationResult = {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    field: rule.field,
                    value: fieldValue,
                    valid: isValid,
                    message: isValid ? '' : this.formatMessage(rule.message, fieldValue, rule.params),
                    severity: rule.severity,
                    timestamp: new Date()
                };

                validationResults.push(validationResult);

                if (isValid) {
                    this.results.passedValidations++;
                } else {
                    this.results.failedValidations++;

                    if (rule.severity === 'error') {
                        this.results.errors.push(validationResult);
                    } else if (rule.severity === 'warning') {
                        this.results.warnings.push(validationResult);
                    }

                    // Fail fast if configured
                    if (this.configuration.failFast && rule.severity === 'error') {
                        break;
                    }
                }

            } catch (error) {
                const errorResult = {
                    ruleId: rule.id,
                    ruleName: rule.name,
                    field: rule.field,
                    valid: false,
                    message: `Validation error: ${error.message}`,
                    severity: 'error',
                    error: error,
                    timestamp: new Date()
                };

                validationResults.push(errorResult);
                this.results.failedValidations++;
                this.results.errors.push(errorResult);

                if (this.configuration.failFast) {
                    break;
                }
            }
        }

        this.results.validationResults = validationResults;
        return this.results;
    }

    // Get nested value from object
    getNestedValue(obj, path) {
        if (!path) return obj;

        return path.split('.').reduce((current, key) => {
            if (current === null || current === undefined) return undefined;
            return current[key];
        }, obj);
    }

    // Check if value is empty
    isEmpty(value) {
        return value === null || value === undefined || value === '' ||
               (Array.isArray(value) && value.length === 0) ||
               (typeof value === 'object' && Object.keys(value).length === 0);
    }

    // Format validation message
    formatMessage(template, value, params) {
        let message = template;
        message = message.replace('{value}', String(value));
        message = message.replace('{params}', params.join(', '));
        return message;
    }

    // Create validation rule templates
    createRuleTemplates() {
        return {
            required: (field, message) => ({
                field,
                validator: (value) => !this.isEmpty(value),
                required: true,
                message: message || `${field} is required`,
                severity: 'error'
            }),

            optional: (field, validator, params, message) => ({
                field,
                validator,
                params,
                required: false,
                message: message || `${field} is invalid`
            }),

            type: (field, type, message) => ({
                field,
                validator: `type.${type}`,
                required: false,
                message: message || `${field} must be of type ${type}`
            }),

            format: (field, format, message) => ({
                field,
                validator: `format.${format}`,
                required: false,
                message: message || `${field} must be a valid ${format}`
            }),

            range: (field, min, max, message) => ({
                field,
                validator: 'range.between',
                params: [min, max],
                required: false,
                message: message || `${field} must be between ${min} and ${max}`
            }),

            length: (field, min, max, message) => ({
                field,
                validator: 'range.betweenLength',
                params: [min, max],
                required: false,
                message: message || `${field} length must be between ${min} and ${max}`
            }),

            custom: (field, validator, params, message) => ({
                field,
                validator,
                params,
                required: false,
                message: message || `${field} is invalid`
            })
        };
    }

    // Validation presets
    getValidationPresets() {
        return {
            user: {
                name: 'User Validation',
                rules: [
                    { field: 'username', validator: 'type.string', required: true, message: 'Username is required' },
                    { field: 'username', validator: 'format.alphanumeric', message: 'Username must be alphanumeric' },
                    { field: 'username', validator: 'range.minLength', params: [3], message: 'Username must be at least 3 characters' },
                    { field: 'username', validator: 'range.maxLength', params: [20], message: 'Username must be at most 20 characters' },
                    { field: 'email', validator: 'type.string', required: true, message: 'Email is required' },
                    { field: 'email', validator: 'format.email', message: 'Email must be a valid email address' },
                    { field: 'age', validator: 'type.number', required: false, message: 'Age must be a number' },
                    { field: 'age', validator: 'numeric.min', params: [0], message: 'Age must be positive' },
                    { field: 'age', validator: 'numeric.max', params: [150], message: 'Age must be realistic' }
                ]
            },

            project: {
                name: 'Project Validation',
                rules: [
                    { field: 'name', validator: 'type.string', required: true, message: 'Project name is required' },
                    { field: 'name', validator: 'range.minLength', params: [1], message: 'Project name cannot be empty' },
                    { field: 'name', validator: 'range.maxLength', params: [100], message: 'Project name is too long' },
                    { field: 'description', validator: 'type.string', required: false, message: 'Description must be a string' },
                    { field: 'version', validator: 'format.semanticVersion', message: 'Version must be in semantic format (x.y.z)' },
                    { field: 'tags', validator: 'type.array', required: false, message: 'Tags must be an array' }
                ]
            },

            api: {
                name: 'API Response Validation',
                rules: [
                    { field: 'status', validator: 'type.string', required: true, message: 'Status is required' },
                    { field: 'status', validator: 'range.between', params: [200, 599], message: 'Status must be between 200 and 599' },
                    { field: 'data', validator: 'type.object', required: true, message: 'Data object is required' },
                    { field: 'timestamp', validator: 'type.string', required: true, message: 'Timestamp is required' },
                    { field: 'timestamp', validator: 'format.iso8601', message: 'Timestamp must be in ISO 8601 format' }
                ]
            }
        };
    }

    // Validation
    validate() {
        const issues = [];

        // Basic validation
        if (!this.name || this.name.trim() === '') {
            issues.push('Validation model must have a name');
        }

        // Validate rules
        this.rules.forEach((rule, index) => {
            if (!rule.field) {
                issues.push(`Rule ${index + 1}: Field is required`);
            }

            if (!rule.validator) {
                issues.push(`Rule ${index + 1}: Validator is required`);
            }

            try {
                // Try to get validator function
                if (typeof rule.validator !== 'function') {
                    this.getValidator(rule.validator);
                }
            } catch (error) {
                issues.push(`Rule ${index + 1}: Invalid validator - ${error.message}`);
            }
        });

        // Validate configuration
        if (this.configuration.maxErrors < 1) {
            issues.push('Max errors must be at least 1');
        }

        return {
            valid: issues.length === 0,
            issues
        };
    }

    // Statistics
    getStatistics() {
        const total = this.results.totalValidations;
        const passed = this.results.passedValidations;
        const failed = this.results.failedValidations;
        const skipped = this.results.skippedValidations;

        return {
            total,
            passed,
            failed,
            skipped,
            successRate: total > 0 ? (passed / total) * 100 : 0,
            errorCount: this.results.errors.length,
            warningCount: this.results.warnings.length,
            rulesCount: this.rules.length
        };
    }

    // Cloning and serialization
    clone() {
        const cloned = new TestValidationModel({
            name: `${this.name} (Clone)`,
            description: this.description,
            configuration: { ...this.configuration },
            rules: this.rules.map(rule => ({ ...rule })),
            customValidators: { ...this.customValidators }
        });

        return cloned;
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            rules: this.rules,
            configuration: this.configuration,
            customValidators: Object.keys(this.customValidators),
            results: this.results,
            metadata: this.metadata
        };
    }

    static fromJSON(data) {
        const validation = new TestValidationModel(data);
        return validation;
    }

    // Utility methods
    hasErrors() {
        return this.results.errors.length > 0;
    }

    hasWarnings() {
        return this.results.warnings.length > 0;
    }

    isValid() {
        return this.results.errors.length === 0;
    }

    getErrors() {
        return this.results.errors;
    }

    getWarnings() {
        return this.results.warnings;
    }

    getValidationResults() {
        return this.results.validationResults;
    }

    clearResults() {
        this.results = {
            totalValidations: 0,
            passedValidations: 0,
            failedValidations: 0,
            skippedValidations: 0,
            errors: [],
            warnings: [],
            validationResults: []
        };
    }

    // Get summary
    getSummary() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            rulesCount: this.rules.length,
            customValidatorsCount: Object.keys(this.customValidators).length,
            isValid: this.isValid(),
            errorsCount: this.results.errors.length,
            warningsCount: this.results.warnings.length,
            createdAt: this.metadata.createdAt
        };
    }
}