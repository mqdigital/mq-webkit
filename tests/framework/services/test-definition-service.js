import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import { TestCase } from '../models/test-case.js';
import { TestSuite } from '../models/test-suite.js';
import { TestBatch } from '../models/test-batch.js';
import { TestStatus } from '../enums/test-status.js';
import { TestPriority } from '../enums/test-priority.js';
import { TestCategory } from '../enums/test-category.js';

/**
 * Test Definition Management Service
 *
 * Manages test definitions, suites, and configurations:
 * - Test definition storage and retrieval
 * - Test suite management and composition
 * - Test dependency resolution
 * - Test configuration management
 * - Test template processing
 * - Test definition validation
 * - Test discovery and loading
 * - Test metadata management
 */
export class TestDefinitionService {
  constructor({
    definitionStore = new Map(),
    testDirectory = '/tmp/webkit-cli-test/tests',
    configDirectory = '/tmp/webkit-cli-test/config',
    templateDirectory = '/tmp/webkit-cli-test/templates',
    schemaValidator = null,
    logger = console
  } = {}) {
    this.definitionStore = definitionStore;
    this.testDirectory = testDirectory;
    this.configDirectory = configDirectory;
    this.templateDirectory = templateDirectory;
    this.schemaValidator = schemaValidator;
    this.logger = logger;

    // Runtime properties
    this.loadedDefinitions = new Set();
    this.dependencyGraph = new Map();
    this.definitionCache = new Map();
    this.metadata = {
      totalDefinitions: 0,
      totalSuites: 0,
      totalBatches: 0,
      lastLoaded: null
    };
  }

  /**
   * Create a test definition
   */
  async createDefinition(definitionData) {
    const definition = this.normalizeDefinition(definitionData);
    const definitionId = definition.id || uuidv4();

    definition.id = definitionId;
    definition.createdAt = new Date();
    definition.updatedAt = new Date();

    // Validate definition
    const validationErrors = this.validateDefinition(definition);
    if (validationErrors.length > 0) {
      throw new Error(`Invalid test definition: ${validationErrors.join(', ')}`);
    }

    // Store definition
    this.definitionStore.set(definitionId, definition);
    this.definitionCache.set(definitionId, definition);
    this.loadedDefinitions.add(definitionId);

    // Update metadata
    this.updateMetadata();

    return definition;
  }

  /**
   * Get test definition by ID
   */
  async getDefinition(definitionId) {
    const definition = this.definitionCache.get(definitionId);

    if (!definition) {
      const storedDefinition = this.definitionStore.get(definitionId);
      if (!storedDefinition) {
        throw new Error(`Test definition not found: ${definitionId}`);
      }

      // Cache the definition
      this.definitionCache.set(definitionId, storedDefinition);
      this.loadedDefinitions.add(definitionId);
      return storedDefinition;
    }

    return definition;
  }

  /**
   * Get all test definitions
   */
  async getAllDefinitions(filters = {}) {
    const definitions = Array.from(this.definitionStore.values());

    return definitions.filter(definition => {
      if (filters.type && definition.type !== filters.type) return false;
      if (filters.category && definition.category !== filters.category) return false;
      if (filters.status && definition.status !== filters.status) return false;
      if (filters.priority && definition.priority !== filters.priority) return false;
      if (filters.tags && !filters.tags.every(tag => definition.tags?.includes(tag))) return false;
      return true;
    });
  }

  /**
   * Update a test definition
   */
  async updateDefinition(definitionId, updates) {
    const definition = await this.getDefinition(definitionId);

    // Apply updates
    const updatedDefinition = {
      ...definition,
      ...updates,
      id: definitionId, // Preserve ID
      updatedAt: new Date()
    };

    // Validate updated definition
    const validationErrors = this.validateDefinition(updatedDefinition);
    if (validationErrors.length > 0) {
      throw new Error(`Invalid test definition update: ${validationErrors.join(', ')}`);
    }

    // Store updated definition
    this.definitionStore.set(definitionId, updatedDefinition);
    this.definitionCache.set(definitionId, updatedDefinition);

    // Update dependency graph if dependencies changed
    if (updates.dependencies) {
      await this.updateDependencyGraph(definitionId, updates.dependencies);
    }

    return updatedDefinition;
  }

  /**
   * Delete a test definition
   */
  async deleteDefinition(definitionId) {
    if (!this.definitionStore.has(definitionId)) {
      throw new Error(`Test definition not found: ${definitionId}`);
    }

    // Remove from stores
    this.definitionStore.delete(definitionId);
    this.definitionCache.delete(definitionId);
    this.loadedDefinitions.delete(definitionId);

    // Remove from dependency graph
    this.dependencyGraph.delete(definitionId);

    // Remove as dependency from other definitions
    for (const [id, deps] of this.dependencyGraph.entries()) {
      const index = deps.indexOf(definitionId);
      if (index !== -1) {
        deps.splice(index, 1);
      }
    }

    this.updateMetadata();
  }

  /**
   * Create a test suite
   */
  async createSuite(suiteData) {
    const suite = suiteData instanceof TestSuite
      ? suiteData
      : new TestSuite(suiteData);

    // Validate suite
    const validationErrors = suite.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Invalid test suite: ${validationErrors.join(', ')}`);
    }

    // Store suite
    this.definitionStore.set(suite.id, suite);
    this.definitionCache.set(suite.id, suite);
    this.loadedDefinitions.add(suite.id);

    // Update metadata
    this.metadata.totalSuites++;

    return suite;
  }

  /**
   * Get test suite by ID
   */
  async getSuite(suiteId) {
    const suite = this.definitionCache.get(suiteId);

    if (!suite) {
      const storedSuite = this.definitionStore.get(suiteId);
      if (!storedSuite || !(storedSuite instanceof TestSuite)) {
        throw new Error(`Test suite not found: ${suiteId}`);
      }

      this.definitionCache.set(suiteId, storedSuite);
      this.loadedDefinitions.add(suiteId);
      return storedSuite;
    }

    return suite;
  }

  /**
   * Get all test suites
   */
  async getAllSuites(filters = {}) {
    const suites = Array.from(this.definitionStore.values())
      .filter(def => def instanceof TestSuite);

    return suites.filter(suite => {
      if (filters.name && !suite.name.includes(filters.name)) return false;
      if (filters.status && suite.status !== filters.status) return false;
      if (filters.category && !filters.category.includes(suite.category)) return false;
      return true;
    });
  }

  /**
   * Create a test batch
   */
  async createBatch(batchData) {
    const batch = batchData instanceof TestBatch
      ? batchData
      : new TestBatch(batchData);

    // Validate batch
    const validationErrors = batch.validate();
    if (validationErrors.length > 0) {
      throw new Error(`Invalid test batch: ${validationErrors.join(', ')}`);
    }

    // Store batch
    this.definitionStore.set(batch.id, batch);
    this.definitionCache.set(batch.id, batch);
    this.loadedDefinitions.add(batch.id);

    // Update metadata
    this.metadata.totalBatches++;

    return batch;
  }

  /**
   * Get test batch by ID
   */
  async getBatch(batchId) {
    const batch = this.definitionCache.get(batchId);

    if (!batch) {
      const storedBatch = this.definitionStore.get(batchId);
      if (!storedBatch || !(storedBatch instanceof TestBatch)) {
        throw new Error(`Test batch not found: ${batchId}`);
      }

      this.definitionCache.set(batchId, storedBatch);
      this.loadedDefinitions.add(batchId);
      return storedBatch;
    }

    return batch;
  }

  /**
   * Get all test batches
   */
  async getAllBatches(filters = {}) {
    const batches = Array.from(this.definitionStore.values())
      .filter(def => def instanceof TestBatch);

    return batches.filter(batch => {
      if (filters.name && !batch.name.includes(filters.name)) return false;
      if (filters.status && batch.status !== filters.status) return false;
      if (filters.executionMode && batch.executionMode !== filters.executionMode) return false;
      return true;
    });
  }

  /**
   * Resolve test dependencies
   */
  async resolveDependencies(definitionId) {
    const definition = await this.getDefinition(definitionId);
    const dependencies = this.dependencyGraph.get(definitionId) || [];
    const resolvedDependencies = [];

    for (const depId of dependencies) {
      try {
        const dependency = await this.getDefinition(depId);
        resolvedDependencies.push(dependency);

        // Recursively resolve dependencies
        const subDependencies = await this.resolveDependencies(depId);
        resolvedDependencies.push(...subDependencies);
      } catch (error) {
        this.logger.warn(`Failed to resolve dependency ${depId} for ${definitionId}: ${error.message}`);
      }
    }

    return resolvedDependencies;
  }

  /**
   * Create test definition from template
   */
  async createFromTemplate(templateId, variables = {}) {
    // This would integrate with the TestTemplate model
    // For now, we'll create a basic definition
    const templateData = {
      name: `Template-based Test ${Date.now()}`,
      description: `Test created from template ${templateId}`,
      variables,
      templateId,
      type: 'template-based'
    };

    return this.createDefinition(templateData);
  }

  /**
   * Load definitions from directory
   */
  async loadDefinitionsFromDirectory(directory = this.testDirectory) {
    try {
      const files = await fs.readdir(directory);
      const definitionFiles = files.filter(file =>
        file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.yaml')
      );

      const loadedDefinitions = [];

      for (const file of definitionFiles) {
        try {
          const filePath = path.join(directory, file);
          const definition = await this.loadDefinitionFromFile(filePath);
          if (definition) {
            loadedDefinitions.push(definition);
          }
        } catch (error) {
          this.logger.error(`Failed to load definition from ${file}: ${error.message}`);
        }
      }

      this.metadata.lastLoaded = new Date();
      return loadedDefinitions;
    } catch (error) {
      this.logger.error(`Failed to load definitions from directory ${directory}: ${error.message}`);
      return [];
    }
  }

  /**
   * Load definition from file
   */
  async loadDefinitionFromFile(filePath) {
    const ext = path.extname(filePath);
    let definitionData;

    if (ext === '.js') {
      // Clear cache for module reloading
      delete require.cache[require.resolve(filePath)];
      definitionData = require(filePath);
    } else if (ext === '.json') {
      const content = await fs.readFile(filePath, 'utf8');
      definitionData = JSON.parse(content);
    } else if (ext === '.yaml' || ext === '.yml') {
      // Would need a YAML parser here
      throw new Error('YAML support not implemented');
    } else {
      throw new Error(`Unsupported file format: ${ext}`);
    }

    // Handle default exports
    if (definitionData.default) {
      definitionData = definitionData.default;
    }

    return this.createDefinition(definitionData);
  }

  /**
   * Save definition to file
   */
  async saveDefinitionToFile(definitionId, filePath) {
    const definition = await this.getDefinition(definitionId);
    const ext = path.extname(filePath);

    let content;
    if (ext === '.json') {
      content = JSON.stringify(definition, null, 2);
    } else if (ext === '.js') {
      content = `export default ${JSON.stringify(definition, null, 2)};`;
    } else {
      throw new Error(`Unsupported file format: ${ext}`);
    }

    await fs.writeFile(filePath, content, 'utf8');
    return filePath;
  }

  /**
   * Search test definitions
   */
  async searchDefinitions(query) {
    const searchTerms = query.toLowerCase().split(' ');
    const definitions = Array.from(this.definitionStore.values());

    return definitions.filter(definition => {
      const searchableText = [
        definition.id,
        definition.name,
        definition.description,
        definition.category,
        definition.type,
        ...(definition.tags || []),
        ...(definition.metadata ? Object.values(definition.metadata) : [])
      ].join(' ').toLowerCase();

      return searchTerms.every(term => searchableText.includes(term));
    });
  }

  /**
   * Get test definitions by category
   */
  async getDefinitionsByCategory(category) {
    return Array.from(this.definitionStore.values())
      .filter(definition => definition.category === category);
  }

  /**
   * Get test definitions by priority
   */
  async getDefinitionsByPriority(priority) {
    return Array.from(this.definitionStore.values())
      .filter(definition => definition.priority === priority);
  }

  /**
   * Get test definitions by tags
   */
  async getDefinitionsByTags(tags) {
    return Array.from(this.definitionStore.values())
      .filter(definition =>
        tags.every(tag => definition.tags?.includes(tag))
      );
  }

  /**
   * Validate test definitions
   */
  async validateAllDefinitions() {
    const definitions = await this.getAllDefinitions();
    const validationResults = [];

    for (const definition of definitions) {
      try {
        const errors = this.validateDefinition(definition);
        validationResults.push({
          definitionId: definition.id,
          valid: errors.length === 0,
          errors
        });
      } catch (error) {
        validationResults.push({
          definitionId: definition.id,
          valid: false,
          errors: [error.message]
        });
      }
    }

    return validationResults;
  }

  /**
   * Get definition statistics
   */
  async getStatistics() {
    const definitions = Array.from(this.definitionStore.values());
    const categories = {};
    const types = {};
    const priorities = {};

    for (const definition of definitions) {
      // Count by category
      const category = definition.category || 'unknown';
      categories[category] = (categories[category] || 0) + 1;

      // Count by type
      const type = definition.type || 'unknown';
      types[type] = (types[type] || 0) + 1;

      // Count by priority
      const priority = definition.priority || 'unknown';
      priorities[priority] = (priorities[priority] || 0) + 1;
    }

    return {
      totalDefinitions: definitions.length,
      totalSuites: this.metadata.totalSuites,
      totalBatches: this.metadata.totalBatches,
      loadedDefinitions: this.loadedDefinitions.size,
      cachedDefinitions: this.definitionCache.size,
      categories,
      types,
      priorities,
      lastLoaded: this.metadata.lastLoaded
    };
  }

  /**
   * Export test definitions
   */
  async exportDefinitions(format = 'json', filters = {}) {
    const definitions = await this.getAllDefinitions(filters);

    switch (format) {
      case 'json':
        return JSON.stringify(definitions, null, 2);
      case 'summary':
        return this.exportSummary(definitions);
      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.definitionCache.clear();
    this.loadedDefinitions.clear();
  }

  // Private helper methods

  /**
   * Normalize test definition
   */
  normalizeDefinition(definitionData) {
    const normalized = { ...definitionData };

    // Ensure required fields
    if (!normalized.name) {
      throw new Error('Test definition name is required');
    }

    // Set default values
    normalized.type = normalized.type || 'test-case';
    normalized.category = normalized.category || TestCategory.INTEGRATION;
    normalized.priority = normalized.priority || TestPriority.MEDIUM;
    normalized.status = normalized.status || TestStatus.PENDING;
    normalized.tags = normalized.tags || [];
    normalized.metadata = normalized.metadata || {};

    return normalized;
  }

  /**
   * Validate test definition
   */
  validateDefinition(definition) {
    const errors = [];

    // Basic validation
    if (!definition.name || definition.name.trim() === '') {
      errors.push('Name is required');
    }

    if (!definition.type) {
      errors.push('Type is required');
    }

    if (definition.type === 'test-case' && !definition.testFunction) {
      errors.push('Test cases require a testFunction');
    }

    // Validate dependencies exist
    if (definition.dependencies) {
      for (const depId of definition.dependencies) {
        if (!this.definitionStore.has(depId)) {
          errors.push(`Dependency not found: ${depId}`);
        }
      }
    }

    // Schema validation if available
    if (this.schemaValidator) {
      try {
        this.schemaValidator.validate(definition);
      } catch (error) {
        errors.push(`Schema validation failed: ${error.message}`);
      }
    }

    return errors;
  }

  /**
   * Update dependency graph
   */
  async updateDependencyGraph(definitionId, dependencies) {
    this.dependencyGraph.set(definitionId, dependencies || []);

    // Check for circular dependencies
    if (await this.hasCircularDependency(definitionId)) {
      throw new Error('Circular dependency detected');
    }
  }

  /**
   * Check for circular dependencies
   */
  async hasCircularDependency(definitionId, visited = new Set()) {
    if (visited.has(definitionId)) {
      return true;
    }

    visited.add(definitionId);
    const dependencies = this.dependencyGraph.get(definitionId) || [];

    for (const depId of dependencies) {
      if (await this.hasCircularDependency(depId, new Set(visited))) {
        return true;
      }
    }

    return false;
  }

  /**
   * Update metadata
   */
  updateMetadata() {
    this.metadata.totalDefinitions = this.definitionStore.size;
    this.metadata.lastLoaded = new Date();
  }

  /**
   * Export summary
   */
  exportSummary(definitions) {
    const summary = {
      totalDefinitions: definitions.length,
      types: {},
      categories: {},
      priorities: {},
      exportedAt: new Date().toISOString()
    };

    for (const definition of definitions) {
      // Count by type
      summary.types[definition.type] = (summary.types[definition.type] || 0) + 1;

      // Count by category
      summary.categories[definition.category] = (summary.categories[definition.category] || 0) + 1;

      // Count by priority
      summary.priorities[definition.priority] = (summary.priorities[definition.priority] || 0) + 1;
    }

    return summary;
  }
}