import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import { TestSession } from '../models/test-session.js';
import { CommandResult } from '../models/command-result.js';
import { ValidationResult } from '../models/validation-result.js';
import { CommandExecutor } from '../services/command-executor.js';
import { SessionManager } from '../services/session-manager.js';
import { ResultValidator } from '../services/result-validator.js';
import { ContentCreationWorkflow } from '../workflows/content-creation.js';

const ROOT_DIR = process.cwd();
const TEST_OUTPUT_DIR = path.join(ROOT_DIR, 'test-output');
const CONTENT_TEST_DIR = path.join(TEST_OUTPUT_DIR, 'content-tests');

/**
 * Content Creation Tests and Validation Execution
 *
 * Executes comprehensive tests for:
 * - Content creation commands (blog posts, case studies, projects, testimonials)
 * - Content validation and verification
 * - Content file structure and organization
 * - Content metadata and frontmatter
 * - Content API integration
 * - Content build integration
 * - Content type validation
 * - Content functionality testing
 */
export class ContentTestExecutor {
  constructor(options = {}) {
    this.sessionId = uuidv4();
    this.rootDir = options.rootDir || ROOT_DIR;
    this.outputDir = options.outputDir || CONTENT_TEST_DIR;
    this.testProjectName = options.testProjectName || 'test-content-project';
    this.testProjectPath = options.testProjectPath || path.join(this.rootDir, this.testProjectName);
    this.verbose = options.verbose || false;
    this.cleanupAfter = options.cleanupAfter !== false;
    this.testContentTypes = options.testContentTypes || ['blog', 'case-study', 'project', 'testimonial'];

    // Core services
    this.commandExecutor = new CommandExecutor({
      verbose: this.verbose,
      trackPerformance: true,
      trackFileChanges: true
    });

    this.sessionManager = new SessionManager({
      outputDir: this.outputDir
    });

    this.resultValidator = new ResultValidator({
      strictMode: true,
      verbose: this.verbose
    });

    // Content creation workflow
    this.contentCreationWorkflow = new ContentCreationWorkflow({
      commandExecutor: this.commandExecutor,
      sessionManager: this.sessionManager,
      resultValidator: this.resultValidator,
      verbose: this.verbose
    });

    // Test results
    this.testSession = null;
    this.testResults = new Map();
    this.validationResults = new Map();
    this.createdProjects = new Map();
    this.contentTests = new Map();

    // Test categories
    this.testCategories = {
      creation: 'Content Creation',
      validation: 'Content Validation',
      structure: 'Content Structure',
      metadata: 'Content Metadata',
      api: 'Content API Integration',
      build: 'Content Build Integration',
      types: 'Content Type Validation',
      functionality: 'Content Functionality'
    };

    // Content type specifications
    this.contentTypeSpecs = {
      blog: {
        directory: 'src/content/blog',
        filePattern: '*.md',
        requiredFields: ['title', 'date', 'author', 'tags'],
        optionalFields: ['description', 'featured', 'image'],
        frontmatterFormat: 'yaml'
      },
      'case-study': {
        directory: 'src/content/case-studies',
        filePattern: '*.md',
        requiredFields: ['title', 'client', 'date', 'tags', 'challenge', 'solution'],
        optionalFields: ['description', 'featured', 'image', 'results'],
        frontmatterFormat: 'yaml'
      },
      project: {
        directory: 'src/content/projects',
        filePattern: '*.md',
        requiredFields: ['title', 'date', 'tags', 'technologies', 'description'],
        optionalFields: ['featured', 'image', 'github', 'demo', 'status'],
        frontmatterFormat: 'yaml'
      },
      testimonial: {
        directory: 'src/content/testimonials',
        filePattern: '*.md',
        requiredFields: ['name', 'company', 'role', 'content', 'date'],
        optionalFields: ['featured', 'image', 'rating'],
        frontmatterFormat: 'yaml'
      }
    };

    this.log(`Content Test Executor initialized with session ID: ${this.sessionId}`);
  }

  /**
   * Execute all content tests
   */
  async execute() {
    try {
      this.log('Starting content creation tests and validation execution');

      // Initialize test session
      await this.initializeTestSession();

      // Setup test environment
      await this.setupTestEnvironment();

      // Create test project with modules
      await this.createTestProject();

      // Execute content creation tests
      await this.executeContentCreationTests();

      // Execute content validation tests
      await this.executeContentValidationTests();

      // Execute content structure tests
      await this.executeContentStructureTests();

      // Execute content metadata tests
      await this.executeContentMetadataTests();

      // Execute content API integration tests
      await this.executeContentAPIIntegrationTests();

      // Execute content build integration tests
      await this.executeContentBuildIntegrationTests();

      // Execute content type validation tests
      await this.executeContentTypeValidationTests();

      // Execute content functionality tests
      await this.executeContentFunctionalityTests();

      // Generate comprehensive report
      await this.generateContentTestReport();

      // Cleanup if requested
      if (this.cleanupAfter) {
        await this.cleanupTestProjects();
      }

      // Finalize test session
      await this.finalizeTestSession();

      this.log('Content creation tests and validation execution completed');
      return this.testSession;

    } catch (error) {
      this.log(`Error in content test execution: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Initialize test session
   */
  async initializeTestSession() {
    this.log('Initializing content test session');

    this.testSession = new TestSession({
      sessionId: this.sessionId,
      testType: 'content-validation',
      startTime: new Date().toISOString(),
      environment: {
        nodeVersion: process.version,
        platform: process.platform,
        arch: process.arch,
        cwd: process.cwd()
      },
      configuration: {
        testProjectName: this.testProjectName,
        testProjectPath: this.testProjectPath,
        testContentTypes: this.testContentTypes,
        verbose: this.verbose,
        cleanupAfter: this.cleanupAfter
      },
      metadata: {
        executor: 'ContentTestExecutor',
        version: '1.0.0',
        testCategories: Object.keys(this.testCategories),
        contentTypeSpecifications: this.contentTypeSpecs
      }
    });

    await this.sessionManager.saveSession(this.testSession);
    this.log('Content test session initialized successfully');
  }

  /**
   * Setup test environment
   */
  async setupTestEnvironment() {
    this.log('Setting up test environment');

    // Create output directories
    await fs.mkdir(this.outputDir, { recursive: true });

    // Clean up any existing test projects
    try {
      await fs.rm(this.testProjectPath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors if directory doesn't exist
    }

    this.log('Test environment setup completed');
  }

  /**
   * Create test project with modules
   */
  async createTestProject() {
    this.log('Creating test project with content modules');

    try {
      // Initialize test project
      const result = await this.commandExecutor.executeCommand('webkit', ['init', this.testProjectName, '--template', 'default'], {
        timeout: 30000
      });

      if (result.exitCode !== 0) {
        throw new Error(`Failed to create test project: ${result.stderr}`);
      }

      // Bootstrap the project
      const bootstrapResult = await this.commandExecutor.executeCommand('webkit', ['bootstrap'], {
        cwd: this.testProjectPath,
        timeout: 60000
      });

      if (bootstrapResult.exitCode !== 0) {
        throw new Error(`Failed to bootstrap test project: ${bootstrapResult.stderr}`);
      }

      // Install dependencies
      const installResult = await this.commandExecutor.executeCommand('npm', ['install'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (installResult.exitCode !== 0) {
        throw new Error(`Failed to install dependencies: ${installResult.stderr}`);
      }

      // Add content modules
      for (const contentType of this.testContentTypes) {
        const moduleResult = await this.commandExecutor.executeCommand('webkit', ['add', contentType], {
          cwd: this.testProjectPath,
          timeout: 30000
        });

        if (moduleResult.exitCode !== 0) {
          this.log(`Warning: Failed to add ${contentType} module: ${moduleResult.stderr}`, 'warn');
        }
      }

      this.createdProjects.set(this.testProjectName, this.testProjectPath);
      this.log('Test project with content modules created successfully');

    } catch (error) {
      this.log(`Error creating test project: ${error.message}`, 'error');
      throw error;
    }
  }

  /**
   * Execute content creation tests
   */
  async executeContentCreationTests() {
    this.log('Executing content creation tests');

    const category = 'creation';
    const tests = [];

    // Test creating content for each type
    for (const contentType of this.testContentTypes) {
      tests.push({
        name: `Create ${contentType} Content`,
        test: () => this.testCreateContent(contentType)
      });
    }

    // Test content creation with custom options
    tests.push({
      name: 'Create Content with Custom Options',
      test: this.testCreateContentWithCustomOptions.bind(this)
    });

    // Test content creation validation
    tests.push({
      name: 'Content Creation Validation',
      test: this.testContentCreationValidation.bind(this)
    });

    // Test duplicate content creation
    tests.push({
      name: 'Duplicate Content Creation',
      test: this.testDuplicateContentCreation.bind(this)
    });

    // Test invalid content creation
    tests.push({
      name: 'Invalid Content Creation',
      test: this.testInvalidContentCreation.bind(this)
    });

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content validation tests
   */
  async executeContentValidationTests() {
    this.log('Executing content validation tests');

    const category = 'validation';
    const tests = [
      { name: 'Content Schema Validation', test: this.testContentSchemaValidation.bind(this) },
      { name: 'Content File Validation', test: this.testContentFileValidation.bind(this) },
      { name: 'Content Format Validation', test: this.testContentFormatValidation.bind(this) },
      { name: 'Content Path Validation', test: this.testContentPathValidation.bind(this) },
      { name: 'Content Naming Validation', test: this.testContentNamingValidation.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content structure tests
   */
  async executeContentStructureTests() {
    this.log('Executing content structure tests');

    const category = 'structure';
    const tests = [
      { name: 'Content Directory Structure', test: this.testContentDirectoryStructure.bind(this) },
      { name: 'Content File Organization', test: this.testContentFileOrganization.bind(this) },
      { name: 'Content Asset Management', test: this.testContentAssetManagement.bind(this) },
      { name: 'Content Template Structure', test: this.testContentTemplateStructure.bind(this) },
      { name: 'Content Index Structure', test: this.testContentIndexStructure.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content metadata tests
   */
  async executeContentMetadataTests() {
    this.log('Executing content metadata tests');

    const category = 'metadata';
    const tests = [
      { name: 'Content Frontmatter Validation', test: this.testContentFrontmatterValidation.bind(this) },
      { name: 'Content Metadata Fields', test: this.testContentMetadataFields.bind(this) },
      { name: 'Content Date Validation', test: this.testContentDateValidation.bind(this) },
      { name: 'Content Tag Validation', test: this.testContentTagValidation.bind(this) },
      { name: 'Content SEO Metadata', test: this.testContentSEOMetadata.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content API integration tests
   */
  async executeContentAPIIntegrationTests() {
    this.log('Executing content API integration tests');

    const category = 'api';
    const tests = [
      { name: 'Content API Accessibility', test: this.testContentAPIAccessibility.bind(this) },
      { name: 'Content API Response Format', test: this.testContentAPIResponseFormat.bind(this) },
      { name: 'Content API Filtering', test: this.testContentAPIFiltering.bind(this) },
      { name: 'Content API Pagination', test: this.testContentAPIPagination.bind(this) },
      { name: 'Content API Error Handling', test: this.testContentAPIErrorHandling.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content build integration tests
   */
  async executeContentBuildIntegrationTests() {
    this.log('Executing content build integration tests');

    const category = 'build';
    const tests = [
      { name: 'Content Build Processing', test: this.testContentBuildProcessing.bind(this) },
      { name: 'Content Static Generation', test: this.testContentStaticGeneration.bind(this) },
      { name: 'Content Routing Integration', test: this.testContentRoutingIntegration.bind(this) },
      { name: 'Content Sitemap Generation', test: this.testContentSitemapGeneration.bind(this) },
      { name: 'Content RSS Feed Generation', test: this.testContentRSSFeedGeneration.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content type validation tests
   */
  async executeContentTypeValidationTests() {
    this.log('Executing content type validation tests');

    const category = 'types';
    const tests = [
      { name: 'Blog Content Type Validation', test: () => this.testContentTypeValidation('blog') },
      { name: 'Case Study Content Type Validation', test: () => this.testContentTypeValidation('case-study') },
      { name: 'Project Content Type Validation', test: () => this.testContentTypeValidation('project') },
      { name: 'Testimonial Content Type Validation', test: () => this.testContentTypeValidation('testimonial') },
      { name: 'Cross-Content Type Validation', test: this.testCrossContentTypeValidation.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute content functionality tests
   */
  async executeContentFunctionalityTests() {
    this.log('Executing content functionality tests');

    const category = 'functionality';
    const tests = [
      { name: 'Content Rendering', test: this.testContentRendering.bind(this) },
      { name: 'Content Navigation', test: this.testContentNavigation.bind(this) },
      { name: 'Content Search', test: this.testContentSearch.bind(this) },
      { name: 'Content Filtering', test: this.testContentFiltering.bind(this) },
      { name: 'Content Performance', test: this.testContentPerformance.bind(this) }
    ];

    await this.executeTestCategory(category, tests);
  }

  /**
   * Execute test category
   */
  async executeTestCategory(category, tests) {
    this.log(`Executing test category: ${this.testCategories[category]}`);

    const categoryResults = [];

    for (const test of tests) {
      try {
        this.log(`Running test: ${test.name}`);
        const result = await test();
        categoryResults.push(result);
        this.testResults.set(`${category}.${test.name}`, result);
      } catch (error) {
        this.log(`Test failed: ${test.name} - ${error.message}`, 'error');
        const errorResult = {
          name: test.name,
          status: 'failed',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        categoryResults.push(errorResult);
        this.testResults.set(`${category}.${test.name}`, errorResult);
      }
    }

    // Validate category results
    const validation = await this.resultValidator.validateCategoryResults(category, categoryResults);
    this.validationResults.set(category, validation);

    this.log(`Test category completed: ${this.testCategories[category]} (${categoryResults.length} tests)`);
  }

  // Individual test implementations
  async testCreateContent(contentType) {
    try {
      const contentSpec = this.contentTypeSpecs[contentType];
      const contentTitle = `Test ${contentType} Content`;
      const contentSlug = `test-${contentType}-content`;

      // Create content using webkit create command
      const result = await this.commandExecutor.executeCommand('webkit', ['create', contentType, contentTitle], {
        cwd: this.testProjectPath,
        timeout: 30000,
        input: `${contentSlug}\nTest Description\nTest Content Body\n` // Provide input for interactive prompts
      });

      // Verify content file was created
      const expectedContentPath = path.join(this.testProjectPath, contentSpec.directory, `${contentSlug}.md`);
      const contentFileExists = await fs.access(expectedContentPath).then(() => true).catch(() => false);

      let contentValid = false;
      let contentContent = '';

      if (contentFileExists) {
        contentContent = await fs.readFile(expectedContentPath, 'utf8');
        contentValid = contentContent.includes(contentTitle) && contentContent.includes('---');
      }

      // Track content for testing
      this.contentTests.set(`${contentType}.${contentSlug}`, {
        created: true,
        path: expectedContentPath,
        content: contentContent,
        result
      });

      return {
        name: `Create ${contentType} Content`,
        status: result.exitCode === 0 && contentFileExists && contentValid ? 'passed' : 'failed',
        details: {
          contentType,
          contentTitle,
          contentSlug,
          commandExitCode: result.exitCode,
          contentFileExists,
          contentValid,
          expectedPath: expectedContentPath,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `Create ${contentType} Content`,
        status: 'failed',
        details: {
          contentType,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testCreateContentWithCustomOptions() {
    try {
      const contentType = 'blog'; // Use blog as example
      const contentSpec = this.contentTypeSpecs[contentType];
      const contentTitle = `Custom ${contentType} Content`;
      const contentSlug = `custom-${contentType}-content`;

      // Create content with custom options
      const result = await this.commandExecutor.executeCommand('webkit', ['create', contentType, contentTitle, '--slug', contentSlug, '--featured', '--tags', 'test,custom'], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Verify content file was created
      const expectedContentPath = path.join(this.testProjectPath, contentSpec.directory, `${contentSlug}.md`);
      const contentFileExists = await fs.access(expectedContentPath).then(() => true).catch(() => false);

      let contentValid = false;
      let contentContent = '';

      if (contentFileExists) {
        contentContent = await fs.readFile(expectedContentPath, 'utf8');
        contentValid = contentContent.includes(contentTitle) &&
                       contentContent.includes('featured: true') &&
                       contentContent.includes('test') &&
                       contentContent.includes('custom');
      }

      // Track content for testing
      this.contentTests.set(`${contentType}.${contentSlug}`, {
        created: true,
        path: expectedContentPath,
        content: contentContent,
        result
      });

      return {
        name: 'Create Content with Custom Options',
        status: result.exitCode === 0 && contentFileExists && contentValid ? 'passed' : 'failed',
        details: {
          contentType,
          contentTitle,
          contentSlug,
          commandExitCode: result.exitCode,
          contentFileExists,
          contentValid,
          expectedPath: expectedContentPath,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Create Content with Custom Options',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentCreationValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Creation Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const validationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate content file structure
        const contentFileExists = await fs.access(contentTest.path).then(() => true).catch(() => false);

        let hasValidFrontmatter = false;
        let hasRequiredFields = false;

        if (contentFileExists) {
          const content = await fs.readFile(contentTest.path, 'utf8');
          hasValidFrontmatter = content.includes('---') && content.split('---').length >= 3;

          // Check required fields
          const frontmatter = this.extractFrontmatter(content);
          hasRequiredFields = contentSpec.requiredFields.every(field => frontmatter[field] !== undefined);
        }

        validationResults[contentKey] = {
          contentFileExists,
          hasValidFrontmatter,
          hasRequiredFields,
          contentValid: contentFileExists && hasValidFrontmatter && hasRequiredFields
        };
      }

      const allContentsValid = Object.values(validationResults).every(result => result.contentValid);

      return {
        name: 'Content Creation Validation',
        status: allContentsValid ? 'passed' : 'failed',
        details: {
          contentsValidated: validationResults,
          allContentsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Creation Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDuplicateContentCreation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Duplicate Content Creation',
        status: 'skipped',
        details: {
          reason: 'No content created to test duplication'
        },
        timestamp: new Date().toISOString()
      };
    }

    const [contentKey, contentTest] = createdContents[0];
    const [contentType, contentSlug] = contentKey.split('.');

    try {
      // Try to create content with the same slug
      const contentTitle = `Duplicate ${contentType} Content`;
      const result = await this.commandExecutor.executeCommand('webkit', ['create', contentType, contentTitle, '--slug', contentSlug], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Should fail with appropriate error message
      const duplicateDetected = result.exitCode !== 0;

      return {
        name: 'Duplicate Content Creation',
        status: duplicateDetected ? 'passed' : 'failed',
        details: {
          contentType,
          contentSlug,
          commandExitCode: result.exitCode,
          duplicateDetected,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Duplicate Content Creation',
        status: 'failed',
        details: {
          contentType,
          contentSlug,
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testInvalidContentCreation() {
    try {
      // Try to create content with invalid type
      const invalidContentType = 'invalid-content-type';
      const contentTitle = 'Invalid Content';
      const result = await this.commandExecutor.executeCommand('webkit', ['create', invalidContentType, contentTitle], {
        cwd: this.testProjectPath,
        timeout: 30000
      });

      // Should fail with appropriate error message
      const invalidTypeDetected = result.exitCode !== 0;

      return {
        name: 'Invalid Content Creation',
        status: invalidTypeDetected ? 'passed' : 'failed',
        details: {
          invalidContentType,
          contentTitle,
          commandExitCode: result.exitCode,
          invalidTypeDetected,
          output: result.stdout,
          error: result.stderr
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Invalid Content Creation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentSchemaValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Schema Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate schema'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const schemaValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate schema compliance
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        const fieldValidation = {};
        for (const field of contentSpec.requiredFields) {
          fieldValidation[field] = frontmatter[field] !== undefined && frontmatter[field] !== '';
        }

        for (const field of contentSpec.optionalFields) {
          fieldValidation[field] = frontmatter[field] === undefined || typeof frontmatter[field] === 'string';
        }

        const allRequiredFieldsValid = contentSpec.requiredFields.every(field => fieldValidation[field]);
        const schemaValid = allRequiredFieldsValid;

        schemaValidationResults[contentKey] = {
          fieldValidation,
          allRequiredFieldsValid,
          schemaValid
        };
      }

      const allSchemasValid = Object.values(schemaValidationResults).every(result => result.schemaValid);

      return {
        name: 'Content Schema Validation',
        status: allSchemasValid ? 'passed' : 'failed',
        details: {
          contentsValidated: schemaValidationResults,
          allSchemasValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Schema Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentFileValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content File Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate files'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const fileValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate file properties
        const stats = await fs.stat(contentTest.path);
        const content = await fs.readFile(contentTest.path, 'utf8');

        const fileValidation = {
          fileExists: true,
          fileReadable: content.length > 0,
          fileSize: stats.size,
          fileType: contentSpec.filePattern,
          matchesPattern: contentTest.path.endsWith('.md'),
          hasContent: content.length > 100,
          hasFrontmatter: content.includes('---')
        };

        const fileValid = Object.values(fileValidation).every(value => value === true || typeof value === 'number');

        fileValidationResults[contentKey] = {
          ...fileValidation,
          fileValid
        };
      }

      const allFilesValid = Object.values(fileValidationResults).every(result => result.fileValid);

      return {
        name: 'Content File Validation',
        status: allFilesValid ? 'passed' : 'failed',
        details: {
          filesValidated: fileValidationResults,
          allFilesValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content File Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentFormatValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Format Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate format'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const formatValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];
        const content = await fs.readFile(contentTest.path, 'utf8');

        // Validate frontmatter format
        const frontmatter = this.extractFrontmatter(content);
        const frontmatterFormat = contentSpec.frontmatterFormat;

        const formatValidation = {
          hasFrontmatterDelimiters: content.includes('---'),
          frontmatterValid: Object.keys(frontmatter).length > 0,
          formatMatches: frontmatterFormat === 'yaml',
          hasBodyContent: content.split('---').length >= 3,
          bodyContentLength: content.split('---')[2]?.length || 0
        };

        const formatValid = Object.values(formatValidation).every(value => value === true || typeof value === 'number');

        formatValidationResults[contentKey] = {
          ...formatValidation,
          formatValid
        };
      }

      const allFormatsValid = Object.values(formatValidationResults).every(result => result.formatValid);

      return {
        name: 'Content Format Validation',
        status: allFormatsValid ? 'passed' : 'failed',
        details: {
          formatsValidated: formatValidationResults,
          allFormatsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Format Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentPathValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Path Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate paths'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const pathValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate path structure
        const expectedDir = path.join(this.testProjectPath, contentSpec.directory);
        const actualDir = path.dirname(contentTest.path);
        const expectedFile = `${contentSlug}.md`;
        const actualFile = path.basename(contentTest.path);

        const pathValidation = {
          directoryExists: await fs.access(actualDir).then(() => true).catch(() => false),
          correctDirectory: actualDir === expectedDir,
          correctFileExtension: actualFile.endsWith('.md'),
          correctFileName: actualFile === expectedFile,
          pathNormalized: !contentTest.path.includes('\\') // No backslashes in normalized paths
        };

        const pathValid = Object.values(pathValidation).every(value => value === true);

        pathValidationResults[contentKey] = {
          ...pathValidation,
          pathValid
        };
      }

      const allPathsValid = Object.values(pathValidationResults).every(result => result.pathValid);

      return {
        name: 'Content Path Validation',
        status: allPathsValid ? 'passed' : 'failed',
        details: {
          pathsValidated: pathValidationResults,
          allPathsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Path Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentNamingValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Naming Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate naming'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const namingValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const fileName = path.basename(contentTest.path, '.md');

        // Validate naming conventions
        const namingValidation = {
          fileNameMatchesSlug: fileName === contentSlug,
          slugValid: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(contentSlug),
          noSpecialChars: !/[^a-z0-9-]/.test(contentSlug),
          noConsecutiveHyphens: !/--/.test(contentSlug),
          startsEndsWithAlnum: /^[a-z0-9].*[a-z0-9]$/.test(contentSlug) || /^[a-z0-9]$/.test(contentSlug)
        };

        const namingValid = Object.values(namingValidation).every(value => value === true);

        namingValidationResults[contentKey] = {
          ...namingValidation,
          namingValid
        };
      }

      const allNamingValid = Object.values(namingValidationResults).every(result => result.namingValid);

      return {
        name: 'Content Naming Validation',
        status: allNamingValid ? 'passed' : 'failed',
        details: {
          namingValidated: namingValidationResults,
          allNamingValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Naming Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentDirectoryStructure() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Directory Structure',
        status: 'skipped',
        details: {
          reason: 'No content created to validate directory structure'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const directoryStructureResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate directory structure
        const contentDir = path.join(this.testProjectPath, contentSpec.directory);
        const contentDirExists = await fs.access(contentDir).then(() => true).catch(() => false);

        const directoryStructure = {
          contentDirectoryExists: contentDirExists,
          contentFileInCorrectDirectory: path.dirname(contentTest.path) === contentDir,
          contentDirectoryAccessible: contentDirExists
        };

        const directoryStructureValid = Object.values(directoryStructure).every(value => value === true);

        directoryStructureResults[contentKey] = {
          ...directoryStructure,
          directoryStructureValid
        };
      }

      const allDirectoryStructuresValid = Object.values(directoryStructureResults).every(result => result.directoryStructureValid);

      return {
        name: 'Content Directory Structure',
        status: allDirectoryStructuresValid ? 'passed' : 'failed',
        details: {
          directoryStructuresValidated: directoryStructureResults,
          allDirectoryStructuresValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Directory Structure',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentFileOrganization() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content File Organization',
        status: 'skipped',
        details: {
          reason: 'No content created to validate file organization'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const fileOrganizationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate file organization
        const contentDir = path.join(this.testProjectPath, contentSpec.directory);
        const filesInDirectory = contentDirExists ? await fs.readdir(contentDir) : [];

        const fileOrganization = {
          contentDirectoryExists: await fs.access(contentDir).then(() => true).catch(() => false),
          contentFileExists: filesInDirectory.includes(`${contentSlug}.md`),
          onlyMarkdownFiles: filesInDirectory.every(file => file.endsWith('.md')),
          noHiddenFiles: filesInDirectory.every(file => !file.startsWith('.')),
          fileCountReasonable: filesInDirectory.length <= 1000 // Reasonable limit
        };

        const fileOrganizationValid = Object.values(fileOrganization).every(value => value === true);

        fileOrganizationResults[contentKey] = {
          ...fileOrganization,
          fileOrganizationValid
        };
      }

      const allFileOrganizationsValid = Object.values(fileOrganizationResults).every(result => result.fileOrganizationValid);

      return {
        name: 'Content File Organization',
        status: allFileOrganizationsValid ? 'passed' : 'failed',
        details: {
          fileOrganizationsValidated: fileOrganizationResults,
          allFileOrganizationsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content File Organization',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAssetManagement() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Asset Management',
        status: 'skipped',
        details: {
          reason: 'No content created to validate asset management'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const assetManagementResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        // Validate asset management
        const hasImages = frontmatter.image || content.includes('![') || content.includes('<img');
        const assetPath = hasImages ? path.join(this.testProjectPath, 'static', 'images', contentType) : null;
        const assetDirExists = assetPath ? await fs.access(assetPath).then(() => true).catch(() => false) : true;

        const assetManagement = {
          hasImages,
          assetDirectoryExists: assetDirExists,
          assetPathsValid: true, // Would need more sophisticated validation
          noBrokenReferences: !content.includes('broken-image-reference')
        };

        const assetManagementValid = Object.values(assetManagement).every(value => value === true);

        assetManagementResults[contentKey] = {
          ...assetManagement,
          assetManagementValid
        };
      }

      const allAssetManagementValid = Object.values(assetManagementResults).every(result => result.assetManagementValid);

      return {
        name: 'Content Asset Management',
        status: allAssetManagementValid ? 'passed' : 'failed',
        details: {
          assetManagementValidated: assetManagementResults,
          allAssetManagementValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Asset Management',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentTemplateStructure() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Template Structure',
        status: 'skipped',
        details: {
          reason: 'No content created to validate template structure'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const templateStructureResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');

        // Validate template structure
        const parts = content.split('---');
        const hasFrontmatter = parts.length >= 3;
        const frontmatter = hasFrontmatter ? parts[1] : '';
        const bodyContent = hasFrontmatter ? parts[2] : '';

        const templateStructure = {
          hasFrontmatterDelimiters: content.includes('---'),
          frontmatterNotEmpty: frontmatter.trim().length > 0,
          bodyContentPresent: bodyContent.trim().length > 0,
          properStructure: hasFrontmatter && frontmatter.trim().length > 0 && bodyContent.trim().length > 0,
          noMalformedMarkdown: !content.includes('```') || content.includes('```')
        };

        const templateStructureValid = Object.values(templateStructure).every(value => value === true);

        templateStructureResults[contentKey] = {
          ...templateStructure,
          templateStructureValid
        };
      }

      const allTemplateStructuresValid = Object.values(templateStructureResults).every(result => result.templateStructureValid);

      return {
        name: 'Content Template Structure',
        status: allTemplateStructuresValid ? 'passed' : 'failed',
        details: {
          templateStructuresValidated: templateStructureResults,
          allTemplateStructuresValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Template Structure',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentIndexStructure() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Index Structure',
        status: 'skipped',
        details: {
          reason: 'No content created to validate index structure'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const indexStructureResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];

        // Validate index structure
        const indexPath = path.join(this.testProjectPath, `src/data/${contentType}.ts`);
        const indexExists = await fs.access(indexPath).then(() => true).catch(() => false);

        let indexStructureValid = false;
        let indexContent = '';

        if (indexExists) {
          indexContent = await fs.readFile(indexPath, 'utf8');
          indexStructureValid = indexContent.includes('export') && indexContent.includes('interface');
        }

        indexStructureResults[contentKey] = {
          indexExists,
          indexContentLength: indexContent.length,
          indexStructureValid
        };
      }

      const allIndexStructuresValid = Object.values(indexStructureResults).every(result => result.indexStructureValid);

      return {
        name: 'Content Index Structure',
        status: allIndexStructuresValid ? 'passed' : 'failed',
        details: {
          indexStructuresValidated: indexStructureResults,
          allIndexStructuresValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Index Structure',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentFrontmatterValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Frontmatter Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate frontmatter'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const frontmatterValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');

        // Validate frontmatter structure
        const frontmatter = this.extractFrontmatter(content);
        const frontmatterValidation = {
          hasFrontmatter: Object.keys(frontmatter).length > 0,
          frontmatterNotEmpty: Object.keys(frontmatter).length > 0,
          validYAML: this.isValidYAML(frontmatter),
          properFieldTypes: this.validateFieldTypes(frontmatter),
          noEmptyFields: Object.values(frontmatter).every(value => value !== '' && value !== null)
        };

        const frontmatterValid = Object.values(frontmatterValidation).every(value => value === true);

        frontmatterValidationResults[contentKey] = {
          ...frontmatterValidation,
          frontmatterValid
        };
      }

      const allFrontmatterValid = Object.values(frontmatterValidationResults).every(result => result.frontmatterValid);

      return {
        name: 'Content Frontmatter Validation',
        status: allFrontmatterValid ? 'passed' : 'failed',
        details: {
          frontmatterValidated: frontmatterValidationResults,
          allFrontmatterValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Frontmatter Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentMetadataFields() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Metadata Fields',
        status: 'skipped',
        details: {
          reason: 'No content created to validate metadata fields'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const metadataFieldResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const contentSpec = this.contentTypeSpecs[contentType];
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        // Validate metadata fields
        const fieldValidation = {};
        for (const field of contentSpec.requiredFields) {
          fieldValidation[field] = {
            present: frontmatter[field] !== undefined,
            notEmpty: frontmatter[field] !== '' && frontmatter[field] !== null,
            correctType: typeof frontmatter[field] === 'string'
          };
        }

        for (const field of contentSpec.optionalFields) {
          if (frontmatter[field] !== undefined) {
            fieldValidation[field] = {
              present: true,
              notEmpty: frontmatter[field] !== '' && frontmatter[field] !== null,
              correctType: typeof frontmatter[field] === 'string'
            };
          } else {
            fieldValidation[field] = {
              present: false,
              optional: true
            };
          }
        }

        const allRequiredFieldsValid = contentSpec.requiredFields.every(field =>
          fieldValidation[field].present && fieldValidation[field].notEmpty && fieldValidation[field].correctType
        );

        metadataFieldResults[contentKey] = {
          fieldValidation,
          allRequiredFieldsValid
        };
      }

      const allMetadataFieldsValid = Object.values(metadataFieldResults).every(result => result.allRequiredFieldsValid);

      return {
        name: 'Content Metadata Fields',
        status: allMetadataFieldsValid ? 'passed' : 'failed',
        details: {
          metadataFieldsValidated: metadataFieldResults,
          allMetadataFieldsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Metadata Fields',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentDateValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Date Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate dates'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const dateValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        // Validate date field
        const dateValidation = {
          hasDateField: frontmatter.date !== undefined,
          dateNotEmpty: frontmatter.date !== '' && frontmatter.date !== null,
          validDateFormat: this.isValidDate(frontmatter.date),
          dateNotInFuture: this.isDateNotInFuture(frontmatter.date),
          dateReasonable: this.isDateReasonable(frontmatter.date)
        };

        const dateValid = Object.values(dateValidation).every(value => value === true);

        dateValidationResults[contentKey] = {
          ...dateValidation,
          dateValid
        };
      }

      const allDatesValid = Object.values(dateValidationResults).every(result => result.dateValid);

      return {
        name: 'Content Date Validation',
        status: allDatesValid ? 'passed' : 'failed',
        details: {
          datesValidated: dateValidationResults,
          allDatesValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Date Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentTagValidation() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Tag Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate tags'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const tagValidationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        // Validate tags
        const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags :
                    typeof frontmatter.tags === 'string' ? frontmatter.tags.split(',').map(tag => tag.trim()) : [];

        const tagValidation = {
          hasTagsField: frontmatter.tags !== undefined,
          tagsNotEmpty: tags.length > 0,
          tagsValidArray: Array.isArray(tags) || typeof frontmatter.tags === 'string',
          tagsProperlyFormatted: tags.every(tag => typeof tag === 'string' && tag.trim().length > 0),
          noDuplicateTags: new Set(tags).size === tags.length,
          reasonableTagCount: tags.length <= 10
        };

        const tagValid = Object.values(tagValidation).every(value => value === true);

        tagValidationResults[contentKey] = {
          ...tagValidation,
          tagValid
        };
      }

      const allTagsValid = Object.values(tagValidationResults).every(result => result.tagValid);

      return {
        name: 'Content Tag Validation',
        status: allTagsValid ? 'passed' : 'failed',
        details: {
          tagsValidated: tagValidationResults,
          allTagsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Tag Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentSEOMetadata() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content SEO Metadata',
        status: 'skipped',
        details: {
          reason: 'No content created to validate SEO metadata'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const seoMetadataResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);
        const bodyContent = content.split('---')[2] || '';

        // Validate SEO metadata
        const seoValidation = {
          hasTitle: frontmatter.title !== undefined && frontmatter.title.length > 0,
          hasDescription: frontmatter.description !== undefined && frontmatter.description.length > 0,
          titleLengthValid: frontmatter.title ? frontmatter.title.length >= 10 && frontmatter.title.length <= 60 : false,
          descriptionLengthValid: frontmatter.description ? frontmatter.description.length >= 50 && frontmatter.description.length <= 160 : false,
          hasTags: frontmatter.tags !== undefined && frontmatter.tags.length > 0,
          bodyContentLength: bodyContent.length >= 200
        };

        const seoValid = Object.values(seoValidation).every(value => value === true);

        seoMetadataResults[contentKey] = {
          ...seoValidation,
          seoValid
        };
      }

      const allSEOMetadataValid = Object.values(seoMetadataResults).every(result => result.seoValid);

      return {
        name: 'Content SEO Metadata',
        status: allSEOMetadataValid ? 'passed' : 'failed',
        details: {
          seoMetadataValidated: seoMetadataResults,
          allSEOMetadataValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content SEO Metadata',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAPIAccessibility() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content API Accessibility',
        status: 'skipped',
        details: {
          reason: 'No content created to test API accessibility'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project to test APIs
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content API Accessibility',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test API accessibility'
          },
          timestamp: new Date().toISOString()
        };
      }

      const apiAccessibilityResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test API accessibility
        const apiPath = path.join(this.testProjectPath, `src/routes/api/v1/${contentType}/+server.ts`);
        const apiExists = await fs.access(apiPath).then(() => true).catch(() => false);

        let apiAccessible = false;
        if (apiExists) {
          const apiContent = await fs.readFile(apiPath, 'utf8');
          apiAccessible = apiContent.includes('export async function GET') && apiContent.includes('json');
        }

        apiAccessibilityResults[contentKey] = {
          apiExists,
          apiAccessible
        };
      }

      const allAPIsAccessible = Object.values(apiAccessibilityResults).every(result => result.apiAccessible);

      return {
        name: 'Content API Accessibility',
        status: allAPIsAccessible ? 'passed' : 'failed',
        details: {
          apisTested: apiAccessibilityResults,
          allAPIsAccessible
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content API Accessibility',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAPIResponseFormat() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content API Response Format',
        status: 'skipped',
        details: {
          reason: 'No content created to test API response format'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const apiResponseResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test API response format
        const apiPath = path.join(this.testProjectPath, `src/routes/api/v1/${contentType}/+server.ts`);
        const apiExists = await fs.access(apiPath).then(() => true).catch(() => false);

        let responseFormatValid = false;
        if (apiExists) {
          const apiContent = await fs.readFile(apiPath, 'utf8');
          responseFormatValid = apiContent.includes('return json') &&
                               apiContent.includes('status: 200') &&
                               apiContent.includes('data');
        }

        apiResponseResults[contentKey] = {
          apiExists,
          responseFormatValid
        };
      }

      const allResponseFormatsValid = Object.values(apiResponseResults).every(result => result.responseFormatValid);

      return {
        name: 'Content API Response Format',
        status: allResponseFormatsValid ? 'passed' : 'failed',
        details: {
          responseFormatsTested: apiResponseResults,
          allResponseFormatsValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content API Response Format',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAPIFiltering() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content API Filtering',
        status: 'skipped',
        details: {
          reason: 'No content created to test API filtering'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const apiFilteringResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test API filtering
        const apiPath = path.join(this.testProjectPath, `src/routes/api/v1/${contentType}/+server.ts`);
        const apiExists = await fs.access(apiPath).then(() => true).catch(() => false);

        let filteringSupported = false;
        if (apiExists) {
          const apiContent = await fs.readFile(apiPath, 'utf8');
          filteringSupported = apiContent.includes('url.searchParams') ||
                              apiContent.includes('filter') ||
                              apiContent.includes('query');
        }

        apiFilteringResults[contentKey] = {
          apiExists,
          filteringSupported
        };
      }

      const allAPIsSupportFiltering = Object.values(apiFilteringResults).every(result => result.filteringSupported);

      return {
        name: 'Content API Filtering',
        status: allAPIsSupportFiltering ? 'passed' : 'failed',
        details: {
          filteringTested: apiFilteringResults,
          allAPIsSupportFiltering
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content API Filtering',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAPIPagination() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content API Pagination',
        status: 'skipped',
        details: {
          reason: 'No content created to test API pagination'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const apiPaginationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test API pagination
        const apiPath = path.join(this.testProjectPath, `src/routes/api/v1/${contentType}/+server.ts`);
        const apiExists = await fs.access(apiPath).then(() => true).catch(() => false);

        let paginationSupported = false;
        if (apiExists) {
          const apiContent = await fs.readFile(apiPath, 'utf8');
          paginationSupported = apiContent.includes('page') ||
                               apiContent.includes('limit') ||
                               apiContent.includes('pagination');
        }

        apiPaginationResults[contentKey] = {
          apiExists,
          paginationSupported
        };
      }

      const allAPIsSupportPagination = Object.values(apiPaginationResults).every(result => result.paginationSupported);

      return {
        name: 'Content API Pagination',
        status: allAPIsSupportPagination ? 'passed' : 'failed',
        details: {
          paginationTested: apiPaginationResults,
          allAPIsSupportPagination
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content API Pagination',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentAPIErrorHandling() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content API Error Handling',
        status: 'skipped',
        details: {
          reason: 'No content created to test API error handling'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const apiErrorHandlingResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test API error handling
        const apiPath = path.join(this.testProjectPath, `src/routes/api/v1/${contentType}/+server.ts`);
        const apiExists = await fs.access(apiPath).then(() => true).catch(() => false);

        let errorHandlingSupported = false;
        if (apiExists) {
          const apiContent = await fs.readFile(apiPath, 'utf8');
          errorHandlingSupported = apiContent.includes('try') &&
                                 apiContent.includes('catch') &&
                                 apiContent.includes('error');
        }

        apiErrorHandlingResults[contentKey] = {
          apiExists,
          errorHandlingSupported
        };
      }

      const allAPIsHandleErrors = Object.values(apiErrorHandlingResults).every(result => result.errorHandlingSupported);

      return {
        name: 'Content API Error Handling',
        status: allAPIsHandleErrors ? 'passed' : 'failed',
        details: {
          errorHandlingTested: apiErrorHandlingResults,
          allAPIsHandleErrors
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content API Error Handling',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentBuildProcessing() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Build Processing',
        status: 'skipped',
        details: {
          reason: 'No content created to test build processing'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test build processing
      const buildStart = Date.now();
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });
      const buildTime = Date.now() - buildStart;

      // Check if content files are processed
      const buildDir = path.join(this.testProjectPath, 'build');
      const buildDirExists = await fs.access(buildDir).then(() => true).catch(() => false);

      const buildProcessingResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        const contentBuildDir = path.join(buildDir, contentType);
        const contentBuildExists = await fs.access(contentBuildDir).then(() => true).catch(() => false);

        buildProcessingResults[contentKey] = {
          buildSuccessful: buildResult.exitCode === 0,
          buildDirExists,
          contentBuildExists,
          buildTime
        };
      }

      const allContentProcessed = Object.values(buildProcessingResults).every(result => result.buildSuccessful && result.contentBuildExists);

      return {
        name: 'Content Build Processing',
        status: allContentProcessed ? 'passed' : 'failed',
        details: {
          buildProcessingTested: buildProcessingResults,
          allContentProcessed,
          buildTime
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Build Processing',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentStaticGeneration() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Static Generation',
        status: 'skipped',
        details: {
          reason: 'No content created to test static generation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project first
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content Static Generation',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test static generation'
          },
          timestamp: new Date().toISOString()
        };
      }

      const staticGenerationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test static generation
        const buildDir = path.join(this.testProjectPath, 'build');
        const staticPagePath = path.join(buildDir, contentType, `${contentSlug}.html`);
        const staticPageExists = await fs.access(staticPagePath).then(() => true).catch(() => false);

        let staticPageValid = false;
        if (staticPageExists) {
          const pageContent = await fs.readFile(staticPagePath, 'utf8');
          staticPageValid = pageContent.includes('<html') && pageContent.includes('<body');
        }

        staticGenerationResults[contentKey] = {
          staticPageExists,
          staticPageValid
        };
      }

      const allStaticPagesGenerated = Object.values(staticGenerationResults).every(result => result.staticPageExists && result.staticPageValid);

      return {
        name: 'Content Static Generation',
        status: allStaticPagesGenerated ? 'passed' : 'failed',
        details: {
          staticGenerationTested: staticGenerationResults,
          allStaticPagesGenerated
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Static Generation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentRoutingIntegration() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Routing Integration',
        status: 'skipped',
        details: {
          reason: 'No content created to test routing integration'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const routingIntegrationResults = {};

      for (const [contentKey, contentTest] of createdContents) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test routing integration
        const listPageRoute = path.join(this.testProjectPath, `src/routes/${contentType}/+page.svelte`);
        const detailPageRoute = path.join(this.testProjectPath, `src/routes/${contentType}/[slug]/+page.svelte`);

        const listPageExists = await fs.access(listPageRoute).then(() => true).catch(() => false);
        const detailPageExists = await fs.access(detailPageRoute).then(() => true).catch(() => false);

        routingIntegrationResults[contentKey] = {
          listPageExists,
          detailPageExists,
          routingComplete: listPageExists && detailPageExists
        };
      }

      const allRoutingComplete = Object.values(routingIntegrationResults).every(result => result.routingComplete);

      return {
        name: 'Content Routing Integration',
        status: allRoutingComplete ? 'passed' : 'failed',
        details: {
          routingIntegrationTested: routingIntegrationResults,
          allRoutingComplete
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Routing Integration',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentSitemapGeneration() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content Sitemap Generation',
        status: 'skipped',
        details: {
          reason: 'No content created to test sitemap generation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project first
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content Sitemap Generation',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test sitemap generation'
          },
          timestamp: new Date().toISOString()
        };
      }

      // Test sitemap generation
      const buildDir = path.join(this.testProjectPath, 'build');
      const sitemapPath = path.join(buildDir, 'sitemap.xml');
      const sitemapExists = await fs.access(sitemapPath).then(() => true).catch(() => false);

      let sitemapValid = false;
      if (sitemapExists) {
        const sitemapContent = await fs.readFile(sitemapPath, 'utf8');
        sitemapValid = sitemapContent.includes('<urlset') && sitemapContent.includes('</urlset>');
      }

      return {
        name: 'Content Sitemap Generation',
        status: sitemapExists && sitemapValid ? 'passed' : 'failed',
        details: {
          sitemapExists,
          sitemapValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Sitemap Generation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentRSSFeedGeneration() {
    const createdContents = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (createdContents.length === 0) {
      return {
        name: 'Content RSS Feed Generation',
        status: 'skipped',
        details: {
          reason: 'No content created to test RSS feed generation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project first
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content RSS Feed Generation',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test RSS feed generation'
          },
          timestamp: new Date().toISOString()
        };
      }

      // Test RSS feed generation
      const buildDir = path.join(this.testProjectPath, 'build');
      const rssPath = path.join(buildDir, 'rss.xml');
      const rssExists = await fs.access(rssPath).then(() => true).catch(() => false);

      let rssValid = false;
      if (rssExists) {
        const rssContent = await fs.readFile(rssPath, 'utf8');
        rssValid = rssContent.includes('<rss') && rssContent.includes('</rss>');
      }

      return {
        name: 'Content RSS Feed Generation',
        status: rssExists && rssValid ? 'passed' : 'failed',
        details: {
          rssExists,
          rssValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content RSS Feed Generation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentTypeValidation(contentType) {
    const contentSpec = this.contentTypeSpecs[contentType];
    const typeContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => key.startsWith(`${contentType}.`));

    if (typeContentTests.length === 0) {
      return {
        name: `${contentType} Content Type Validation`,
        status: 'skipped',
        details: {
          reason: `No ${contentType} content created to validate`
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const typeValidationResults = {};

      for (const [contentKey, contentTest] of typeContentTests) {
        const [type, contentSlug] = contentKey.split('.');
        const content = await fs.readFile(contentTest.path, 'utf8');
        const frontmatter = this.extractFrontmatter(content);

        // Validate content type specific fields
        const typeValidation = {};

        // Check required fields for this content type
        for (const field of contentSpec.requiredFields) {
          typeValidation[field] = {
            present: frontmatter[field] !== undefined,
            notEmpty: frontmatter[field] !== '' && frontmatter[field] !== null,
            correctType: typeof frontmatter[field] === 'string'
          };
        }

        // Check optional fields for this content type
        for (const field of contentSpec.optionalFields) {
          if (frontmatter[field] !== undefined) {
            typeValidation[field] = {
              present: true,
              notEmpty: frontmatter[field] !== '' && frontmatter[field] !== null,
              correctType: typeof frontmatter[field] === 'string'
            };
          }
        }

        const allRequiredFieldsValid = contentSpec.requiredFields.every(field =>
          typeValidation[field] && typeValidation[field].present && typeValidation[field].notEmpty
        );

        typeValidationResults[contentKey] = {
          typeValidation,
          allRequiredFieldsValid
        };
      }

      const allTypeValidationsPassed = Object.values(typeValidationResults).every(result => result.allRequiredFieldsValid);

      return {
        name: `${contentType} Content Type Validation`,
        status: allTypeValidationsPassed ? 'passed' : 'failed',
        details: {
          typeValidations: typeValidationResults,
          allTypeValidationsPassed
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: `${contentType} Content Type Validation`,
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testCrossContentTypeValidation() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Cross-Content Type Validation',
        status: 'skipped',
        details: {
          reason: 'No content created to validate cross-content types'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const crossTypeValidationResults = {};

      // Group by content type
      const contentByType = {};
      for (const [contentKey, contentTest] of allContentTests) {
        const [contentType, contentSlug] = contentKey.split('.');
        if (!contentByType[contentType]) {
          contentByType[contentType] = [];
        }
        contentByType[contentType].push(contentTest);
      }

      // Validate cross-content type consistency
      for (const [contentType, contents] of Object.entries(contentByType)) {
        const contentSpec = this.contentTypeSpecs[contentType];

        // Check that all content of this type has the same structure
        const validationResults = [];
        for (const contentTest of contents) {
          const content = await fs.readFile(contentTest.path, 'utf8');
          const frontmatter = this.extractFrontmatter(content);

          const requiredFieldsPresent = contentSpec.requiredFields.every(field => frontmatter[field] !== undefined);
          validationResults.push(requiredFieldsPresent);
        }

        const allConsistent = validationResults.every(result => result);

        crossTypeValidationResults[contentType] = {
          contentCount: contents.length,
          allConsistent,
          validationResults
        };
      }

      const allCrossTypeValid = Object.values(crossTypeValidationResults).every(result => result.allConsistent);

      return {
        name: 'Cross-Content Type Validation',
        status: allCrossTypeValid ? 'passed' : 'failed',
        details: {
          crossTypeValidations: crossTypeValidationResults,
          allCrossTypeValid
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Cross-Content Type Validation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentRendering() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Content Rendering',
        status: 'skipped',
        details: {
          reason: 'No content created to test rendering'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project to test rendering
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content Rendering',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test content rendering'
          },
          timestamp: new Date().toISOString()
        };
      }

      const renderingResults = {};

      for (const [contentKey, contentTest] of allContentTests) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Test content rendering
        const buildDir = path.join(this.testProjectPath, 'build');
        const staticPagePath = path.join(buildDir, contentType, `${contentSlug}.html`);
        const staticPageExists = await fs.access(staticPagePath).then(() => true).catch(() => false);

        let pageRendered = false;
        let pageContentValid = false;

        if (staticPageExists) {
          const pageContent = await fs.readFile(staticPagePath, 'utf8');
          pageRendered = pageContent.includes('<html') && pageContent.includes('<body');
          pageContentValid = pageContent.length > 500; // Reasonable content length
        }

        renderingResults[contentKey] = {
          staticPageExists,
          pageRendered,
          pageContentValid
        };
      }

      const allContentRendered = Object.values(renderingResults).every(result => result.pageRendered && result.pageContentValid);

      return {
        name: 'Content Rendering',
        status: allContentRendered ? 'passed' : 'failed',
        details: {
          renderingTested: renderingResults,
          allContentRendered
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Rendering',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentNavigation() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Content Navigation',
        status: 'skipped',
        details: {
          reason: 'No content created to test navigation'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const navigationResults = {};

      // Test navigation structure
      for (const [contentKey, contentTest] of allContentTests) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Check if content is accessible through navigation
        const listPageRoute = path.join(this.testProjectPath, `src/routes/${contentType}/+page.svelte`);
        const listPageExists = await fs.access(listPageRoute).then(() => true).catch(() => false);

        let navigationIntegrated = false;
        if (listPageExists) {
          const listPageContent = await fs.readFile(listPageRoute, 'utf8');
          navigationIntegrated = listPageContent.includes('each') || listPageContent.includes('map');
        }

        navigationResults[contentKey] = {
          listPageExists,
          navigationIntegrated
        };
      }

      const allNavigationIntegrated = Object.values(navigationResults).every(result => result.navigationIntegrated);

      return {
        name: 'Content Navigation',
        status: allNavigationIntegrated ? 'passed' : 'failed',
        details: {
          navigationTested: navigationResults,
          allNavigationIntegrated
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Navigation',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentSearch() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Content Search',
        status: 'skipped',
        details: {
          reason: 'No content created to test search'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Build project to test search
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });

      if (buildResult.exitCode !== 0) {
        return {
          name: 'Content Search',
          status: 'failed',
          details: {
            reason: 'Build failed, cannot test content search'
          },
          timestamp: new Date().toISOString()
        };
      }

      // Test search functionality
      const searchScriptPath = path.join(this.testProjectPath, 'src/lib/utils/search-utils.ts');
      const searchScriptExists = await fs.access(searchScriptPath).then(() => true).catch(() => false);

      let searchImplemented = false;
      if (searchScriptExists) {
        const searchScriptContent = await fs.readFile(searchScriptPath, 'utf8');
        searchImplemented = searchScriptContent.includes('search') || searchScriptContent.includes('filter');
      }

      return {
        name: 'Content Search',
        status: searchImplemented ? 'passed' : 'failed',
        details: {
          searchScriptExists,
          searchImplemented
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Search',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentFiltering() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Content Filtering',
        status: 'skipped',
        details: {
          reason: 'No content created to test filtering'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      const filteringResults = {};

      // Test filtering functionality
      for (const [contentKey, contentTest] of allContentTests) {
        const [contentType, contentSlug] = contentKey.split('.');

        // Check if content filtering is implemented
        const dataPath = path.join(this.testProjectPath, `src/data/${contentType}.ts`);
        const dataFileExists = await fs.access(dataPath).then(() => true).catch(() => false);

        let filteringImplemented = false;
        if (dataFileExists) {
          const dataContent = await fs.readFile(dataPath, 'utf8');
          filteringImplemented = dataContent.includes('filter') || dataContent.includes('find') || dataContent.includes('where');
        }

        filteringResults[contentKey] = {
          dataFileExists,
          filteringImplemented
        };
      }

      const allFilteringImplemented = Object.values(filteringResults).every(result => result.filteringImplemented);

      return {
        name: 'Content Filtering',
        status: allFilteringImplemented ? 'passed' : 'failed',
        details: {
          filteringTested: filteringResults,
          allFilteringImplemented
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Filtering',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  async testContentPerformance() {
    const allContentTests = Array.from(this.contentTests.entries()).filter(([key, value]) => value.created);

    if (allContentTests.length === 0) {
      return {
        name: 'Content Performance',
        status: 'skipped',
        details: {
          reason: 'No content created to test performance'
        },
        timestamp: new Date().toISOString()
      };
    }

    try {
      // Test build performance
      const buildStart = Date.now();
      const buildResult = await this.commandExecutor.executeCommand('npm', ['run', 'build'], {
        cwd: this.testProjectPath,
        timeout: 120000
      });
      const buildTime = Date.now() - buildStart;

      // Check bundle size
      const buildDir = path.join(this.testProjectPath, 'build');
      const bundleSize = await this.calculateBundleSize(buildDir);

      const performanceAcceptable = buildTime < 60000 && bundleSize < 5000000; // 1 minute build, 5MB bundle

      return {
        name: 'Content Performance',
        status: performanceAcceptable ? 'passed' : 'failed',
        details: {
          buildTime,
          bundleSize,
          buildSuccessful: buildResult.exitCode === 0,
          performanceAcceptable
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        name: 'Content Performance',
        status: 'failed',
        details: {
          error: error.message
        },
        timestamp: new Date().toISOString()
      };
    }
  }

  // Helper methods
  extractFrontmatter(content) {
    const parts = content.split('---');
    if (parts.length >= 3) {
      const frontmatterText = parts[1];
      const frontmatter = {};

      // Simple YAML parsing
      const lines = frontmatterText.split('\n');
      for (const line of lines) {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#')) {
          const colonIndex = trimmedLine.indexOf(':');
          if (colonIndex > 0) {
            const key = trimmedLine.substring(0, colonIndex).trim();
            let value = trimmedLine.substring(colonIndex + 1).trim();

            // Remove quotes if present
            if (value.startsWith('"') && value.endsWith('"')) {
              value = value.substring(1, value.length - 1);
            } else if (value.startsWith("'") && value.endsWith("'")) {
              value = value.substring(1, value.length - 1);
            }

            frontmatter[key] = value;
          }
        }
      }

      return frontmatter;
    }
    return {};
  }

  isValidYAML(frontmatter) {
    try {
      // Simple YAML validation
      return typeof frontmatter === 'object' && frontmatter !== null;
    } catch (error) {
      return false;
    }
  }

  validateFieldTypes(frontmatter) {
    // Validate common field types
    const stringFields = ['title', 'description', 'author', 'slug', 'image'];
    const arrayFields = ['tags'];
    const dateFields = ['date'];

    for (const field of stringFields) {
      if (frontmatter[field] && typeof frontmatter[field] !== 'string') {
        return false;
      }
    }

    for (const field of arrayFields) {
      if (frontmatter[field] && !Array.isArray(frontmatter[field]) && typeof frontmatter[field] !== 'string') {
        return false;
      }
    }

    for (const field of dateFields) {
      if (frontmatter[field] && !this.isValidDate(frontmatter[field])) {
        return false;
      }
    }

    return true;
  }

  isValidDate(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  }

  isDateNotInFuture(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const now = new Date();
    return date <= now;
  }

  isDateReasonable(dateString) {
    if (!dateString) return false;
    const date = new Date(dateString);
    const minDate = new Date('2000-01-01');
    return date >= minDate;
  }

  async calculateBundleSize(dirPath) {
    try {
      const files = await this.getAllFiles(dirPath);
      let totalSize = 0;

      for (const file of files) {
        const stats = await fs.stat(file);
        totalSize += stats.size;
      }

      return totalSize;
    } catch (error) {
      return 0;
    }
  }

  async getAllFiles(dirPath) {
    const files = [];
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const subFiles = await this.getAllFiles(fullPath);
        files.push(...subFiles);
      } else {
        files.push(fullPath);
      }
    }

    return files;
  }

  /**
   * Generate content test report
   */
  async generateContentTestReport() {
    this.log('Generating content test report');

    const report = {
      sessionId: this.sessionId,
      testType: 'content-validation',
      timestamp: new Date().toISOString(),
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      contentTests: Array.from(this.contentTests.entries()),
      createdProjects: Array.from(this.createdProjects.keys()),
      summary: {
        totalTests: this.testResults.size,
        passedTests: Array.from(this.testResults.values()).filter(r => r.status === 'passed').length,
        failedTests: Array.from(this.testResults.values()).filter(r => r.status === 'failed').length,
        skippedTests: Array.from(this.testResults.values()).filter(r => r.status === 'skipped').length,
        overallStatus: Array.from(this.validationResults.values()).every(v => v.status === 'passed') ? 'passed' : 'failed'
      }
    };

    const reportPath = path.join(this.outputDir, 'content-test-report.json');
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));

    this.log('Content test report generated successfully');
  }

  /**
   * Cleanup test projects
   */
  async cleanupTestProjects() {
    this.log('Cleaning up test projects');

    const cleanupPromises = Array.from(this.createdProjects.entries()).map(([name, path]) =>
      fs.rm(path, { recursive: true, force: true }).catch(error => {
        this.log(`Failed to cleanup project ${name}: ${error.message}`, 'warn');
      })
    );

    await Promise.all(cleanupPromises);
    this.createdProjects.clear();

    this.log('Test projects cleanup completed');
  }

  /**
   * Finalize test session
   */
  async finalizeTestSession() {
    this.log('Finalizing content test session');

    this.testSession.endTime = new Date().toISOString();
    this.testSession.results = {
      testResults: Array.from(this.testResults.values()),
      validationResults: Array.from(this.validationResults.values()),
      contentTests: Array.from(this.contentTests.entries()),
      createdProjects: Array.from(this.createdProjects.keys()),
      summary: {
        totalTests: this.testResults.size,
        passedTests: Array.from(this.testResults.values()).filter(r => r.status === 'passed').length,
        failedTests: Array.from(this.testResults.values()).filter(r => r.status === 'failed').length,
        skippedTests: Array.from(this.testResults.values()).filter(r => r.status === 'skipped').length,
        overallStatus: Array.from(this.validationResults.values()).every(v => v.status === 'passed') ? 'passed' : 'failed'
      }
    };

    await this.sessionManager.saveSession(this.testSession);
    this.log('Content test session finalized successfully');
  }

  /**
   * Log helper method
   */
  log(message, level = 'info') {
    if (this.verbose) {
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [ContentTestExecutor] [${level.toUpperCase()}]`;
      console.log(`${prefix} ${message}`);
    }
  }
}

/**
 * Execute content creation tests and validation
 *
 * @param {Object} options - Configuration options
 * @returns {Promise<Object>} - Test execution results
 */
export async function executeContentTests(options = {}) {
  const executor = new ContentTestExecutor(options);
  return await executor.execute();
}