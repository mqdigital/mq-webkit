/**
 * ModuleDefinition Model
 *
 * Defines module specifications for the WebKit CLI testing framework.
 * Manages module definitions, capabilities, dependencies, and validation
 * for module management and testing.
 *
 * This model is part of the core testing framework data model and supports
 * comprehensive module management for CLI testing scenarios.
 */

/**
 * ModuleDefinition class for managing CLI modules
 */
export class ModuleDefinition {
  /**
   * Create a new ModuleDefinition instance
   * @param {Object} data - Module data
   * @param {string} data.id - Unique identifier
   * @param {string} data.name - Module name
   * @param {string} data.description - Module description
   * @param {string} data.version - Module version
   * @param {string} data.category - Module category
   * @param {Array<string>} data.capabilities - Module capabilities
   * @param {Array<string>} data.dependencies - Module dependencies
   * @param {Array<string>} data.compatibleTemplates - Compatible template categories
   * @param {Object} data.config - Default configuration
   * @param {Object} data.structure - Module structure definition
   * @param {Object} data.api - API endpoints definition
   * @param {Object} validation - Validation rules
   * @param {Object} metadata - Additional metadata
   */
  constructor({
    id,
    name,
    description,
    version = '1.0.0',
    category = 'general',
    capabilities = [],
    dependencies = [],
    compatibleTemplates = [],
    config = {},
    structure = {},
    api = {},
    validation = {},
    metadata = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.version = version;
    this.category = category;
    this.capabilities = capabilities;
    this.dependencies = dependencies;
    this.compatibleTemplates = compatibleTemplates;
    this.config = config;
    this.structure = structure;
    this.api = api;
    this.validation = validation;
    this.metadata = metadata;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Validate module definition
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

    if (!this.description || typeof this.description !== 'string') {
      errors.push('Valid description is required');
    }

    // Version validation
    if (!this.version || typeof this.version !== 'string') {
      errors.push('Valid version is required');
    } else if (!/^\d+\.\d+\.\d+$/.test(this.version)) {
      warnings.push('Version should follow semantic versioning (x.y.z)');
    }

    // Category validation
    const validCategories = ['content', 'ui', 'api', 'analytics', 'seo', 'general'];
    if (!validCategories.includes(this.category)) {
      warnings.push(`Unknown category: ${this.category}. Valid categories: ${validCategories.join(', ')}`);
    }

    // Capabilities validation
    if (!Array.isArray(this.capabilities)) {
      errors.push('Capabilities must be an array');
    } else if (this.capabilities.length === 0) {
      warnings.push('Module has no defined capabilities');
    }

    // Dependencies validation
    if (!Array.isArray(this.dependencies)) {
      errors.push('Dependencies must be an array');
    }

    // Compatible templates validation
    if (!Array.isArray(this.compatibleTemplates)) {
      errors.push('Compatible templates must be an array');
    }

    // Config validation
    if (this.config && typeof this.config !== 'object') {
      errors.push('Config must be an object');
    }

    // Structure validation
    if (this.structure && typeof this.structure !== 'object') {
      errors.push('Structure must be an object');
    } else if (this.structure) {
      this.validateStructure(errors, warnings);
    }

    // API validation
    if (this.api && typeof this.api !== 'object') {
      errors.push('API definition must be an object');
    } else if (this.api) {
      this.validateAPI(errors, warnings);
    }

    // Validation rules validation
    if (this.validation && typeof this.validation !== 'object') {
      errors.push('Validation rules must be an object');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Validate module structure
   * @param {Array<string>} errors - Errors array to populate
   * @param {Array<string>} warnings - Warnings array to populate
   */
  validateStructure(errors, warnings) {
    if (this.structure.directories && !Array.isArray(this.structure.directories)) {
      errors.push('Structure directories must be an array');
    }

    if (this.structure.files && !Array.isArray(this.structure.files)) {
      errors.push('Structure files must be an array');
    }

    if (this.structure.components && !Array.isArray(this.structure.components)) {
      errors.push('Structure components must be an array');
    }

    if (this.structure.routes && !Array.isArray(this.structure.routes)) {
      errors.push('Structure routes must be an array');
    }
  }

  /**
   * Validate API definition
   * @param {Array<string>} errors - Errors array to populate
   * @param {Array<string>} warnings - Warnings array to populate
   */
  validateAPI(errors, warnings) {
    if (this.api.endpoints && !Array.isArray(this.api.endpoints)) {
      errors.push('API endpoints must be an array');
    }

    if (this.api.endpoints) {
      this.api.endpoints.forEach(endpoint => {
        if (!endpoint.path || typeof endpoint.path !== 'string') {
          errors.push('API endpoints must have valid paths');
        }
        if (!endpoint.method || !['GET', 'POST', 'PUT', 'DELETE'].includes(endpoint.method)) {
          errors.push('API endpoints must have valid HTTP methods');
        }
      });
    }
  }

  /**
   * Check if module is compatible with a template
   * @param {string} templateCategory - Template category
   * @returns {boolean} True if compatible
   */
  isCompatibleWithTemplate(templateCategory) {
    return this.compatibleTemplates.includes(templateCategory) || this.compatibleTemplates.length === 0;
  }

  /**
   * Check if module has a specific capability
   * @param {string} capability - Capability to check
   * @returns {boolean} True if has capability
   */
  hasCapability(capability) {
    return this.capabilities.includes(capability);
  }

  /**
   * Check if module depends on another module
   * @param {string} moduleName - Module name to check
   * @returns {boolean} True if depends on module
   */
  dependsOn(moduleName) {
    return this.dependencies.includes(moduleName);
  }

  /**
   * Get all API endpoints
   * @returns {Array<Object>} Array of API endpoints
   */
  getAPIEndpoints() {
    return this.api.endpoints || [];
  }

  /**
   * Get API endpoint by path
   * @param {string} path - API path
   * @returns {Object|null} API endpoint or null if not found
   */
  getAPIEndpoint(path) {
    return (this.api.endpoints || []).find(endpoint => endpoint.path === path) || null;
  }

  /**
   * Get all files that will be added by this module
   * @returns {Array<Object>} Array of file objects
   */
  getFiles() {
    return this.structure.files || [];
  }

  /**
   * Get all directories that will be added by this module
   * @returns {Array<string>} Array of directory paths
   */
  getDirectories() {
    return this.structure.directories || [];
  }

  /**
   * Get all components provided by this module
   * @returns {Array<Object>} Array of component objects
   */
  getComponents() {
    return this.structure.components || [];
  }

  /**
   * Get all routes provided by this module
   * @returns {Array<Object>} Array of route objects
   */
  getRoutes() {
    return this.structure.routes || [];
  }

  /**
   * Check if module conflicts with another module
   * @param {ModuleDefinition} otherModule - Other module to check
   * @returns {Array<string>} Array of conflict descriptions
   */
  checkConflicts(otherModule) {
    const conflicts = [];

    // Check for file conflicts
    const thisFiles = this.getFiles().map(f => f.path);
    const otherFiles = otherModule.getFiles().map(f => f.path);

    thisFiles.forEach(file => {
      if (otherFiles.includes(file)) {
        conflicts.push(`File conflict: ${file}`);
      }
    });

    // Check for capability conflicts
    this.capabilities.forEach(capability => {
      if (otherModule.hasCapability(capability)) {
        conflicts.push(`Capability conflict: ${capability}`);
      }
    });

    // Check for circular dependencies
    if (this.dependsOn(otherModule.name) && otherModule.dependsOn(this.name)) {
      conflicts.push('Circular dependency detected');
    }

    return conflicts;
  }

  /**
   * Update module configuration
   * @param {Object} updates - Configuration updates
   */
  updateConfig(updates) {
    this.config = { ...this.config, ...updates };
    this.updatedAt = new Date();
  }

  /**
   * Add a capability
   * @param {string} capability - Capability to add
   */
  addCapability(capability) {
    if (!this.capabilities.includes(capability)) {
      this.capabilities.push(capability);
      this.updatedAt = new Date();
    }
  }

  /**
   * Remove a capability
   * @param {string} capability - Capability to remove
   */
  removeCapability(capability) {
    const index = this.capabilities.indexOf(capability);
    if (index > -1) {
      this.capabilities.splice(index, 1);
      this.updatedAt = new Date();
    }
  }

  /**
   * Add compatible template
   * @param {string} templateCategory - Template category to add
   */
  addCompatibleTemplate(templateCategory) {
    if (!this.compatibleTemplates.includes(templateCategory)) {
      this.compatibleTemplates.push(templateCategory);
      this.updatedAt = new Date();
    }
  }

  /**
   * Remove compatible template
   * @param {string} templateCategory - Template category to remove
   */
  removeCompatibleTemplate(templateCategory) {
    const index = this.compatibleTemplates.indexOf(templateCategory);
    if (index > -1) {
      this.compatibleTemplates.splice(index, 1);
      this.updatedAt = new Date();
    }
  }

  /**
   * Clone the module
   * @param {Object} overrides - Properties to override
   * @returns {ModuleDefinition} New instance
   */
  clone(overrides = {}) {
    return new ModuleDefinition({
      id: overrides.id || `${this.id}_clone_${Date.now()}`,
      name: overrides.name || `${this.name} (Clone)`,
      description: overrides.description || this.description,
      version: overrides.version || this.version,
      category: overrides.category || this.category,
      capabilities: overrides.capabilities || [...this.capabilities],
      dependencies: overrides.dependencies || [...this.dependencies],
      compatibleTemplates: overrides.compatibleTemplates || [...this.compatibleTemplates],
      config: overrides.config || { ...this.config },
      structure: overrides.structure || JSON.parse(JSON.stringify(this.structure)),
      api: overrides.api || JSON.parse(JSON.stringify(this.api)),
      validation: overrides.validation || { ...this.validation },
      metadata: overrides.metadata || { ...this.metadata }
    });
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
      version: this.version,
      category: this.category,
      capabilities: this.capabilities,
      dependencies: this.dependencies,
      compatibleTemplates: this.compatibleTemplates,
      config: this.config,
      structure: this.structure,
      api: this.api,
      validation: this.validation,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  /**
   * Create ModuleDefinition from JSON data
   * @param {Object} data - JSON data
   * @returns {ModuleDefinition} ModuleDefinition instance
   */
  static fromJSON(data) {
    return new ModuleDefinition({
      id: data.id,
      name: data.name,
      description: data.description,
      version: data.version,
      category: data.category,
      capabilities: data.capabilities,
      dependencies: data.dependencies,
      compatibleTemplates: data.compatibleTemplates,
      config: data.config,
      structure: data.structure,
      api: data.api,
      validation: data.validation,
      metadata: data.metadata
    });
  }

  /**
   * Create a basic module definition
   * @param {string} name - Module name
   * @param {string} description - Module description
   * @param {string} category - Module category
   * @returns {ModuleDefinition} Basic module instance
   */
  static createBasic(name, description, category = 'general') {
    return new ModuleDefinition({
      id: `module_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      category,
      capabilities: ['basic-functionality'],
      config: {
        enabled: true
      }
    });
  }

  /**
   * Create a blog module definition
   * @returns {ModuleDefinition} Blog module instance
   */
  static createBlogModule() {
    return new ModuleDefinition({
      id: 'module_blog',
      name: 'Blog',
      description: 'Complete blog functionality with posts, categories, and RSS',
      category: 'content',
      capabilities: ['blog-posts', 'categories', 'tags', 'rss-feed', 'comments'],
      dependencies: ['content-management'],
      compatibleTemplates: ['blog', 'general', 'business'],
      config: {
        postsPerPage: 10,
        enableRSS: true,
        enableComments: false
      },
      structure: {
        directories: ['src/lib/components/blog', 'src/routes/blog', 'src/lib/utils/blog'],
        files: [
          {
            path: 'src/routes/blog/+page.svelte',
            content: '<!-- Blog listing page -->'
          },
          {
            path: 'src/lib/components/blog/post-card.svelte',
            content: '<!-- Blog post card component -->'
          }
        ],
        routes: [
          {
            path: '/blog/[slug]',
            component: 'src/routes/blog/[slug]/+page.svelte'
          }
        ],
        components: [
          {
            name: 'PostCard',
            path: 'src/lib/components/blog/post-card.svelte'
          },
          {
            name: 'PostList',
            path: 'src/lib/components/blog/post-list.svelte'
          }
        ]
      },
      api: {
        endpoints: [
          {
            path: '/api/blog/posts',
            method: 'GET',
            description: 'Get blog posts'
          },
          {
            path: '/api/blog/posts',
            method: 'POST',
            description: 'Create blog post'
          }
        ]
      }
    });
  }

  /**
   * Create an analytics module definition
   * @returns {ModuleDefinition} Analytics module instance
   */
  static createAnalyticsModule() {
    return new ModuleDefinition({
      id: 'module_analytics',
      name: 'Analytics',
      description: 'Website analytics and tracking functionality',
      category: 'analytics',
      capabilities: ['page-tracking', 'event-tracking', 'user-analytics'],
      dependencies: [],
      compatibleTemplates: ['blog', 'business', 'portfolio', 'general'],
      config: {
        provider: 'umami',
        trackingId: ''
      },
      structure: {
        files: [
          {
            path: 'src/lib/utils/analytics.js',
            content: '// Analytics utility functions'
          }
        ]
      },
      api: {
        endpoints: [
          {
            path: '/api/analytics/pageview',
            method: 'POST',
            description: 'Track page view'
          }
        ]
      }
    });
  }

  /**
   * Create a projects module definition
   * @returns {ModuleDefinition} Projects module instance
   */
  static createProjectsModule() {
    return new ModuleDefinition({
      id: 'module_projects',
      name: 'Projects',
      description: 'Project portfolio and showcase functionality',
      category: 'content',
      capabilities: ['project-showcase', 'filtering', 'categorization'],
      dependencies: [],
      compatibleTemplates: ['portfolio', 'business', 'general'],
      config: {
        projectsPerPage: 12,
        enableFiltering: true
      },
      structure: {
        directories: ['src/lib/components/projects', 'src/routes/projects'],
        files: [
          {
            path: 'src/routes/projects/+page.svelte',
            content: '<!-- Projects listing page -->'
          },
          {
            path: 'src/lib/components/projects/project-card.svelte',
            content: '<!-- Project card component -->'
          }
        ],
        components: [
          {
            name: 'ProjectCard',
            path: 'src/lib/components/projects/project-card.svelte'
          },
          {
            name: 'ProjectFilter',
            path: 'src/lib/components/projects/project-filter.svelte'
          }
        ]
      },
      api: {
        endpoints: [
          {
            path: '/api/projects',
            method: 'GET',
            description: 'Get projects'
          }
        ]
      }
    });
  }
}

export default ModuleDefinition;