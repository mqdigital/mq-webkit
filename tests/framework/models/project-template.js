/**
 * ProjectTemplate Model
 *
 * Represents project templates for the WebKit CLI testing framework.
 * Manages template definitions, configurations, and validation for
 * project creation and management testing.
 *
 * This model is part of the core testing framework data model and supports
 * comprehensive template management for CLI testing scenarios.
 */

/**
 * ProjectTemplate class for managing project templates
 */
export class ProjectTemplate {
  /**
   * Create a new ProjectTemplate instance
   * @param {Object} data - Template data
   * @param {string} data.id - Unique identifier
   * @param {string} data.name - Template name
   * @param {string} data.description - Template description
   * @param {string} data.version - Template version
   * @param {string} data.category - Template category
   * @param {Object} data.structure - Template structure definition
   * @param {Array<string>} data.dependencies - Required dependencies
   * @param {Array<string>} data.modules - Compatible modules
   * @param {Object} data.config - Default configuration
   * @param {Object} data.validation - Validation rules
   * @param {Object} metadata - Additional metadata
   */
  constructor({
    id,
    name,
    description,
    version = '1.0.0',
    category = 'general',
    structure = {},
    dependencies = [],
    modules = [],
    config = {},
    validation = {},
    metadata = {}
  }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.version = version;
    this.category = category;
    this.structure = structure;
    this.dependencies = dependencies;
    this.modules = modules;
    this.config = config;
    this.validation = validation;
    this.metadata = metadata;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  /**
   * Validate template structure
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
    const validCategories = ['blog', 'business', 'portfolio', 'ecommerce', 'documentation', 'general'];
    if (!validCategories.includes(this.category)) {
      warnings.push(`Unknown category: ${this.category}. Valid categories: ${validCategories.join(', ')}`);
    }

    // Dependencies validation
    if (!Array.isArray(this.dependencies)) {
      errors.push('Dependencies must be an array');
    }

    // Modules validation
    if (!Array.isArray(this.modules)) {
      errors.push('Modules must be an array');
    }

    // Structure validation
    if (!this.structure || typeof this.structure !== 'object') {
      errors.push('Structure must be an object');
    } else {
      this.validateStructure(errors, warnings);
    }

    // Config validation
    if (this.config && typeof this.config !== 'object') {
      errors.push('Config must be an object');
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
   * Validate template structure
   * @param {Array<string>} errors - Errors array to populate
   * @param {Array<string>} warnings - Warnings array to populate
   */
  validateStructure(errors, warnings) {
    if (!this.structure.directories || !Array.isArray(this.structure.directories)) {
      errors.push('Structure must define directories');
    }

    if (!this.structure.files || !Array.isArray(this.structure.files)) {
      errors.push('Structure must define files');
    }

    if (this.structure.directories) {
      this.structure.directories.forEach(dir => {
        if (typeof dir !== 'string') {
          errors.push('Directory paths must be strings');
        }
      });
    }

    if (this.structure.files) {
      this.structure.files.forEach(file => {
        if (!file.path || typeof file.path !== 'string') {
          errors.push('Files must have valid paths');
        }
        if (!file.content && file.content !== '') {
          warnings.push(`File ${file.path} has no content defined`);
        }
      });
    }
  }

  /**
   * Check if template supports a specific module
   * @param {string} moduleName - Module name to check
   * @returns {boolean} True if module is supported
   */
  supportsModule(moduleName) {
    return this.modules.includes(moduleName);
  }

  /**
   * Check if template is compatible with given dependencies
   * @param {Array<string>} dependencies - Dependencies to check
   * @returns {Object} Compatibility result
   */
  checkCompatibility(dependencies) {
    const missing = [];
    const conflicts = [];

    // Check for required dependencies
    this.dependencies.forEach(dep => {
      if (!dependencies.includes(dep)) {
        missing.push(dep);
      }
    });

    // Check for potential conflicts (simplified)
    const conflictingDeps = ['webpack', 'vite']; // Example conflicting dependencies
    dependencies.forEach(dep => {
      if (conflictingDeps.includes(dep) && !this.dependencies.includes(dep)) {
        conflicts.push(dep);
      }
    });

    return {
      isCompatible: missing.length === 0 && conflicts.length === 0,
      missing,
      conflicts
    };
  }

  /**
   * Get all files that will be created
   * @returns {Array<Object>} Array of file objects
   */
  getAllFiles() {
    return this.structure.files || [];
  }

  /**
   * Get all directories that will be created
   * @returns {Array<string>} Array of directory paths
   */
  getAllDirectories() {
    return this.structure.directories || [];
  }

  /**
   * Get file content by path
   * @param {string} filePath - Path to the file
   * @returns {string|null} File content or null if not found
   */
  getFileContent(filePath) {
    const file = this.structure.files?.find(f => f.path === filePath);
    return file ? file.content : null;
  }

  /**
   * Update template configuration
   * @param {Object} updates - Configuration updates
   */
  updateConfig(updates) {
    this.config = { ...this.config, ...updates };
    this.updatedAt = new Date();
  }

  /**
   * Add a compatible module
   * @param {string} moduleName - Module name to add
   */
  addModule(moduleName) {
    if (!this.modules.includes(moduleName)) {
      this.modules.push(moduleName);
      this.updatedAt = new Date();
    }
  }

  /**
   * Remove a compatible module
   * @param {string} moduleName - Module name to remove
   */
  removeModule(moduleName) {
    const index = this.modules.indexOf(moduleName);
    if (index > -1) {
      this.modules.splice(index, 1);
      this.updatedAt = new Date();
    }
  }

  /**
   * Clone the template
   * @param {Object} overrides - Properties to override
   * @returns {ProjectTemplate} New instance
   */
  clone(overrides = {}) {
    return new ProjectTemplate({
      id: overrides.id || `${this.id}_clone_${Date.now()}`,
      name: overrides.name || `${this.name} (Clone)`,
      description: overrides.description || this.description,
      version: overrides.version || this.version,
      category: overrides.category || this.category,
      structure: overrides.structure || JSON.parse(JSON.stringify(this.structure)),
      dependencies: overrides.dependencies || [...this.dependencies],
      modules: overrides.modules || [...this.modules],
      config: overrides.config || { ...this.config },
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
      structure: this.structure,
      dependencies: this.dependencies,
      modules: this.modules,
      config: this.config,
      validation: this.validation,
      metadata: this.metadata,
      createdAt: this.createdAt.toISOString(),
      updatedAt: this.updatedAt.toISOString()
    };
  }

  /**
   * Create ProjectTemplate from JSON data
   * @param {Object} data - JSON data
   * @returns {ProjectTemplate} ProjectTemplate instance
   */
  static fromJSON(data) {
    return new ProjectTemplate({
      id: data.id,
      name: data.name,
      description: data.description,
      version: data.version,
      category: data.category,
      structure: data.structure,
      dependencies: data.dependencies,
      modules: data.modules,
      config: data.config,
      validation: data.validation,
      metadata: data.metadata
    });
  }

  /**
   * Create a basic project template
   * @param {string} name - Template name
   * @param {string} description - Template description
   * @param {string} category - Template category
   * @returns {ProjectTemplate} Basic template instance
   */
  static createBasic(name, description, category = 'general') {
    return new ProjectTemplate({
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      category,
      structure: {
        directories: ['src', 'src/lib', 'src/routes', 'tests'],
        files: [
          {
            path: 'src/routes/+page.svelte',
            content: '<h1>Welcome to ' + name + '</h1>'
          },
          {
            path: 'package.json',
            content: JSON.stringify({
              name: 'my-project',
              version: '1.0.0',
              scripts: {
                dev: 'vite dev',
                build: 'vite build'
              }
            }, null, 2)
          }
        ]
      },
      dependencies: ['vite', '@sveltejs/kit'],
      modules: [],
      config: {
        theme: 'default'
      }
    });
  }

  /**
   * Create a blog template
   * @param {string} name - Template name
   * @returns {ProjectTemplate} Blog template instance
   */
  static createBlogTemplate(name = 'Blog Template') {
    return new ProjectTemplate({
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: 'A complete blog template with posts and categories',
      category: 'blog',
      structure: {
        directories: [
          'src', 'src/lib', 'src/routes', 'tests',
          'src/lib/components', 'src/lib/utils',
          'src/routes/blog', 'src/routes/api'
        ],
        files: [
          {
            path: 'src/routes/+page.svelte',
            content: '<h1>My Blog</h1><p>Welcome to my blog!</p>'
          },
          {
            path: 'src/routes/blog/+page.svelte',
            content: '<h1>Blog Posts</h1><!-- Blog posts will be listed here -->'
          },
          {
            path: 'src/lib/components/blog-post.svelte',
            content: '<!-- Blog post component -->'
          }
        ]
      },
      dependencies: ['vite', '@sveltejs/kit', 'mdsvex'],
      modules: ['blog', 'analytics'],
      config: {
        theme: 'blog',
        features: ['rss', 'categories', 'comments']
      }
    });
  }

  /**
   * Create a portfolio template
   * @param {string} name - Template name
   * @returns {ProjectTemplate} Portfolio template instance
   */
  static createPortfolioTemplate(name = 'Portfolio Template') {
    return new ProjectTemplate({
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: 'A professional portfolio template for showcasing projects',
      category: 'portfolio',
      structure: {
        directories: [
          'src', 'src/lib', 'src/routes', 'tests',
          'src/lib/components', 'src/lib/utils',
          'src/routes/projects', 'src/routes/about'
        ],
        files: [
          {
            path: 'src/routes/+page.svelte',
            content: '<h1>My Portfolio</h1><p>Welcome to my portfolio!</p>'
          },
          {
            path: 'src/routes/projects/+page.svelte',
            content: '<h1>My Projects</h1><!-- Projects will be listed here -->'
          },
          {
            path: 'src/lib/components/project-card.svelte',
            content: '<!-- Project card component -->'
          }
        ]
      },
      dependencies: ['vite', '@sveltejs/kit'],
      modules: ['projects', 'testimonials'],
      config: {
        theme: 'portfolio',
        features: ['filtering', 'animations']
      }
    });
  }
}

export default ProjectTemplate;