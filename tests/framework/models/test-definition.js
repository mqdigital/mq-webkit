/**
 * CommandTestDefinition Model
 *
 * Defines test specifications for CLI commands in the WebKit CLI testing framework.
 * Provides structured test definition capabilities with comprehensive validation
 * and execution parameters.
 *
 * This model is part of the core testing framework data model and supports
 * detailed command test specification and management.
 */

/**
 * CommandTestDefinition class for defining CLI command tests
 */
export class CommandTestDefinition {
  /**
   * Create a new CommandTestDefinition instance
   * @param {Object} data - Test definition data
   * @param {string} data.id - Unique identifier
   * @param {string} data.name - Test name
   * @param {string} data.description - Test description
   * @param {string} data.command - CLI command to test
   * @param {Array<string>} data.arguments - Command arguments
   * @param {Object} data.options - Command options
   * @param {Object} data.expectations - Expected results
   * @param {Object} data.validation - Validation criteria
   * @param {string} data.category - Test category
   * @param {string} data.priority - Test priority
   * @param {Object} metadata - Additional metadata
   */
  constructor({
    id,
    name,
    description,
    command,
    arguments: args = [],
    options = {},
    expectations = {},
    validation = {},
    category = 'general',
    priority = 'medium',
    metadata = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.command = command;
    this.arguments = args;
    this.options = options;
    this.expectations = expectations;
    this.validation = validation;
    this.category = category;
    this.priority = priority;
    this.metadata = metadata;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Get the full command with arguments
   * @returns {string} Complete command string
   */
  getFullCommand() {
    const cmd = [this.command, ...this.arguments];

    // Add options
    Object.entries(this.options).forEach(([key, value]) => {
      if (value === true || value === false) {
        cmd.push(value ? `--${key}` : `--no-${key}`);
      } else if (value !== null && value !== undefined) {
        cmd.push(`--${key}`, value.toString());
      }
    });

    return cmd.join(' ');
  }

  /**
   * Validate test definition
   * @returns {Object} Validation result
   */
  validate() {
    const errors = [];
    const warnings = [];

    // Required fields
    if (!this.id || typeof this.id !== 'string') {
      errors.push('Valid ID is required');
    }

    if (!this.name || typeof this.name !== 'string') {
      errors.push('Valid name is required');
    }

    if (!this.command || typeof this.command !== 'string') {
      errors.push('Valid command is required');
    }

    // Arguments validation
    if (!Array.isArray(this.arguments)) {
      errors.push('Arguments must be an array');
    }

    // Options validation
    if (typeof this.options !== 'object') {
      errors.push('Options must be an object');
    }

    // Expectations validation
    if (!this.expectations || typeof this.expectations !== 'object') {
      errors.push('Expectations must be an object');
    } else {
      // Validate specific expectations
      if (this.expectations.exitCode !== undefined &&
          typeof this.expectations.exitCode !== 'number') {
        errors.push('Exit code expectation must be a number');
      }

      if (this.expectations.stdout !== undefined &&
          typeof this.expectations.stdout !== 'string' &&
          !(this.expectations.stdout instanceof RegExp)) {
        errors.push('stdout expectation must be a string or RegExp');
      }

      if (this.expectations.stderr !== undefined &&
          typeof this.expectations.stderr !== 'string' &&
          !(this.expectations.stderr instanceof RegExp)) {
        errors.push('stderr expectation must be a string or RegExp');
      }

      if (this.expectations.executionTime !== undefined &&
          typeof this.expectations.executionTime !== 'number') {
        errors.push('Execution time expectation must be a number');
      }
    }

    // Validation criteria
    if (this.validation && typeof this.validation !== 'object') {
      errors.push('Validation criteria must be an object');
    }

    // Category validation
    const validCategories = ['unit', 'integration', 'e2e', 'performance', 'contract'];
    if (!validCategories.includes(this.category)) {
      warnings.push(`Unknown category: ${this.category}. Valid categories: ${validCategories.join(', ')}`);
    }

    // Priority validation
    const validPriorities = ['low', 'medium', 'high', 'critical'];
    if (!validPriorities.includes(this.priority)) {
      warnings.push(`Unknown priority: ${this.priority}. Valid priorities: ${validPriorities.join(', ')}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Check if test matches given criteria
   * @param {Object} criteria - Search criteria
   * @returns {boolean} True if matches criteria
   */
  matches(criteria) {
    if (criteria.category && this.category !== criteria.category) {
      return false;
    }

    if (criteria.priority && this.priority !== criteria.priority) {
      return false;
    }

    if (criteria.command && !this.command.includes(criteria.command)) {
      return false;
    }

    if (criteria.name && !this.name.toLowerCase().includes(criteria.name.toLowerCase())) {
      return false;
    }

    return true;
  }

  /**
   * Clone the test definition
   * @param {Object} overrides - Properties to override
   * @returns {CommandTestDefinition} New instance
   */
  clone(overrides = {}) {
    return new CommandTestDefinition({
      id: overrides.id || `${this.id}_clone_${Date.now()}`,
      name: overrides.name || `${this.name} (Clone)`,
      description: overrides.description || this.description,
      command: overrides.command || this.command,
      arguments: overrides.arguments || [...this.arguments],
      options: overrides.options || { ...this.options },
      expectations: overrides.expectations || { ...this.expectations },
      validation: overrides.validation || { ...this.validation },
      category: overrides.category || this.category,
      priority: overrides.priority || this.priority,
      metadata: overrides.metadata || { ...this.metadata }
    });
  }

  /**
   * Update test definition
   * @param {Object} updates - Properties to update
   */
  update(updates) {
    const allowedUpdates = [
      'name', 'description', 'arguments', 'options',
      'expectations', 'validation', 'category', 'priority', 'metadata'
    ];

    allowedUpdates.forEach(key => {
      if (updates[key] !== undefined) {
        if (key === 'arguments') {
          this.arguments = [...updates[key]];
        } else if (key === 'options' || key === 'metadata') {
          this[key] = { ...updates[key] };
        } else {
          this[key] = updates[key];
        }
      }
    });

    this.updatedAt = new Date();
  }

  /**
   * Convert to JSON-serializable object
   * @returns {Object} JSON representation
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      command: this.command,
      arguments: this.arguments,
      options: this.options,
      expectations: this.expectations,
      validation: this.validation,
      category: this.category,
      priority: this.priority,
      fullCommand: this.getFullCommand(),
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  /**
   * Create CommandTestDefinition from JSON data
   * @param {Object} data - JSON data
   * @returns {CommandTestDefinition} CommandTestDefinition instance
   */
  static fromJSON(data) {
    return new CommandTestDefinition({
      id: data.id,
      name: data.name,
      description: data.description,
      command: data.command,
      arguments: data.arguments || [],
      options: data.options || {},
      expectations: data.expectations || {},
      validation: data.validation || {},
      category: data.category,
      priority: data.priority,
      metadata: data.metadata || {}
    });
  }

  /**
   * Create a basic success test definition
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createSuccessTest(command, args = [], name = null) {
    return new CommandTestDefinition({
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name || `${command} success test`,
      description: `Test successful execution of ${command}`,
      command,
      arguments: args,
      expectations: {
        exitCode: 0,
        stdout: expect.stringContaining('success')
      },
      category: 'integration',
      priority: 'medium'
    });
  }

  /**
   * Create a basic error test definition
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {number} expectedExitCode - Expected exit code
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createErrorTest(command, args = [], expectedExitCode = 1, name = null) {
    return new CommandTestDefinition({
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name || `${command} error test`,
      description: `Test error handling of ${command}`,
      command,
      arguments: args,
      expectations: {
        exitCode: expectedExitCode,
        stderr: expect.stringMatching(/error|fail|invalid/i)
      },
      category: 'integration',
      priority: 'medium'
    });
  }

  /**
   * Create a performance test definition
   * @param {string} command - Command to test
   * @param {Array<string>} args - Command arguments
   * @param {number} maxExecutionTime - Maximum execution time in ms
   * @param {string} name - Test name
   * @returns {CommandTestDefinition} Test definition
   */
  static createPerformanceTest(command, args = [], maxExecutionTime = 5000, name = null) {
    return new CommandTestDefinition({
      id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: name || `${command} performance test`,
      description: `Test performance of ${command}`,
      command,
      arguments: args,
      expectations: {
        exitCode: 0,
        executionTime: expect.any(Number)
      },
      validation: {
        maxExecutionTime
      },
      category: 'performance',
      priority: 'medium'
    });
  }
}

export default CommandTestDefinition;