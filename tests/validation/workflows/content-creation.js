/**
 * Content Creation Command Sequence Workflow
 *
 * Implements comprehensive workflow for testing content creation functionality
 * with detailed validation, error handling, and performance monitoring.
 */

import { v4 as uuidv4 } from 'uuid';
import { CLICommandExecutor } from '../services/command-executor.js';
import { ResultValidator } from '../services/result-validator.js';
import { TestEnvironmentSetup } from '../setup-test-env.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Content Creation Workflow
 *
 * Advanced workflow for testing content creation with comprehensive validation,
 * error handling, and performance monitoring.
 */
export class ContentCreationWorkflow {
  constructor(options = {}) {
    this.workflowId = options.workflowId || `workflow_${Date.now()}_${uuidv4().slice(0, 8)}`;
    this.testProjectName = options.testProjectName || `test-content-project-${Date.now()}`;
    this.testProjectPath = options.testProjectPath || `${process.cwd()}/${this.testProjectName}`;
    this.executor = options.executor || new CLICommandExecutor(options.executorOptions);
    this.validator = options.validator || new ResultValidator(options.validatorOptions);
    this.environmentSetup = options.environmentSetup || new TestEnvironmentSetup(options.environmentOptions);
    this.enableCleanup = options.enableCleanup !== false;
    this.enableValidation = options.enableValidation !== false;
    this.enablePerformanceTracking = options.enablePerformanceTracking !== false;
    this.maxRetries = options.maxRetries || 3;
    this.timeout = options.timeout || 60000;
    this.logLevel = options.logLevel || 'info';

    // Content types to test
    this.contentTypes = ['blog', 'project', 'case-study', 'testimonial'];
    this.testContentData = {
      blog: {
        title: 'Test Blog Post',
        slug: 'test-blog-post',
        description: 'A test blog post for validation',
        content: 'This is a test blog post content created during automated testing.'
      },
      project: {
        title: 'Test Project',
        slug: 'test-project',
        description: 'A test project for validation',
        technologies: ['SvelteKit', 'TypeScript', 'Tailwind CSS']
      },
      'case-study': {
        title: 'Test Case Study',
        slug: 'test-case-study',
        description: 'A test case study for validation',
        client: 'Test Client',
        challenge: 'Testing challenge description',
        solution: 'Testing solution description'
      },
      testimonial: {
        name: 'Test Customer',
        role: 'Test Role',
        company: 'Test Company',
        content: 'This is a testimonial created during automated testing.',
        rating: 5
      }
    };

    // Workflow state
    this.executionState = {
      started: false,
      completed: false,
      currentPhase: 'initialization',
      progress: 0,
      errors: [],
      warnings: [],
      results: []
    };

    // Performance tracking
    this.performanceMetrics = {
      startTime: null,
      endTime: null,
      totalDuration: null,
      phaseDurations: {},
      cumulativeExecutionTime: 0
    };

    // Event handlers
    this.eventHandlers = {};
  }

  /**
   * Execute the complete content creation workflow
   */
  async execute() {
    this.executionState.started = true;
    this.performanceMetrics.startTime = Date.now();

    try {
      this.log('info', 'Starting content creation workflow');

      // Phase 1: Environment Setup
      await this.executePhase('environmentSetup', this.setupEnvironment);

      // Phase 2: Project Setup
      await this.executePhase('projectSetup', this.setupProject);

      // Phase 3: Module Installation
      await this.executePhase('moduleInstallation', this.installModules);

      // Phase 4: Blog Content Creation
      await this.executePhase('blogContentCreation', this.testBlogContentCreation);

      // Phase 5: Project Content Creation
      await this.executePhase('projectContentCreation', this.testProjectContentCreation);

      // Phase 6: Case Study Content Creation
      await this.executePhase('caseStudyContentCreation', this.testCaseStudyContentCreation);

      // Phase 7: Testimonial Content Creation
      await this.executePhase('testimonialContentCreation', this.testTestimonialContentCreation);

      // Phase 8: Batch Content Creation
      await this.executePhase('batchContentCreation', this.testBatchContentCreation);

      // Phase 9: Content Validation
      await this.executePhase('contentValidation', this.validateContent);

      // Phase 10: Content Updates
      await this.executePhase('contentUpdates', this.testContentUpdates);

      // Phase 11: Content Deletion
      await this.executePhase('contentDeletion', this.testContentDeletion);

      // Phase 12: Content Integration
      await this.executePhase('contentIntegration', this.testContentIntegration);

      // Phase 13: Content Performance
      await this.executePhase('contentPerformance', this.testContentPerformance);

      // Phase 14: Content Export
      await this.executePhase('contentExport', this.testContentExport);

      // Phase 15: Cleanup Process
      if (this.enableCleanup) {
        await this.executePhase('cleanupProcess', this.cleanupProject);
      }

      this.executionState.completed = true;
      this.executionState.progress = 100;
      this.performanceMetrics.endTime = Date.now();
      this.performanceMetrics.totalDuration = this.performanceMetrics.endTime - this.performanceMetrics.startTime;

      const workflowResult = this.generateWorkflowResult();
      this.triggerEvent('workflowCompleted', workflowResult);

      return workflowResult;

    } catch (error) {
      this.executionState.errors.push({
        phase: this.executionState.currentPhase,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });

      this.log('error', `Workflow failed in phase ${this.executionState.currentPhase}: ${error.message}`);

      const errorResult = this.generateErrorResult(error);
      this.triggerEvent('workflowFailed', errorResult);

      return errorResult;
    }
  }

  /**
   * Execute a workflow phase
   */
  async executePhase(phaseName, phaseFunction) {
    const phaseStartTime = Date.now();
    this.executionState.currentPhase = phaseName;

    this.log('info', `Executing phase: ${phaseName}`);

    try {
      const result = await phaseFunction.call(this);
      const phaseDuration = Date.now() - phaseStartTime;

      this.performanceMetrics.phaseDurations[phaseName] = phaseDuration;
      this.performanceMetrics.cumulativeExecutionTime += phaseDuration;

      this.executionState.results.push({
        phase: phaseName,
        result,
        duration: phaseDuration,
        timestamp: new Date().toISOString(),
        success: result.success !== false
      });

      this.log('info', `Phase ${phaseName} completed successfully in ${phaseDuration}ms`);

      this.triggerEvent('phaseCompleted', {
        phaseName,
        result,
        duration: phaseDuration
      });

      return result;

    } catch (error) {
      const phaseDuration = Date.now() - phaseStartTime;
      this.performanceMetrics.phaseDurations[phaseName] = phaseDuration;

      this.executionState.errors.push({
        phase: phaseName,
        error: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString()
      });

      this.log('error', `Phase ${phaseName} failed: ${error.message}`);

      this.triggerEvent('phaseFailed', {
        phaseName,
        error,
        duration: phaseDuration
      });

      throw error;
    }
  }

  /**
   * Setup environment
   */
  async setupEnvironment() {
    this.log('info', 'Setting up test environment');

    // Validate environment
    const envValidation = await this.environmentSetup.validateEnvironment();
    if (!envValidation.valid) {
      throw new Error(`Environment validation failed: ${envValidation.errors.join(', ')}`);
    }

    // Clean up existing test project
    try {
      await this.environmentSetup.cleanupTestProjects([this.testProjectName]);
    } catch (error) {
      this.log('warn', `Cleanup warning: ${error.message}`);
    }

    // Setup test directories
    await this.environmentSetup.setupTestDirectories();

    return {
      success: true,
      environmentValidation: envValidation,
      testProjectName: this.testProjectName,
      testProjectPath: this.testProjectPath
    };
  }

  /**
   * Setup project
   */
  async setupProject() {
    this.log('info', `Setting up project: ${this.testProjectName}`);

    // Initialize project
    const initResult = await this.executor.executeCommandWithRetry('webkit', ['init', this.testProjectName], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: process.cwd()
    });

    if (!initResult.success) {
      throw new Error(`Project initialization failed: ${initResult.stderr}`);
    }

    // Bootstrap project
    const bootstrapResult = await this.executor.executeCommandWithRetry('webkit', ['bootstrap'], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    if (!bootstrapResult.success) {
      throw new Error(`Bootstrap process failed: ${bootstrapResult.stderr}`);
    }

    return {
      success: true,
      initResult,
      bootstrapResult,
      projectPath: this.testProjectPath,
      projectName: this.testProjectName
    };
  }

  /**
   * Install modules
   */
  async installModules() {
    this.log('info', 'Installing content modules');

    const modulesToInstall = ['blog', 'projects', 'case-studies', 'testimonials'];
    const installResults = {};

    for (const module of modulesToInstall) {
      const result = await this.executor.executeCommandWithRetry('webkit', ['add', module], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      installResults[module] = {
        success: result.success,
        commandResult: result,
        module
      };

      if (!result.success) {
        this.log('warn', `Failed to install module ${module}: ${result.stderr}`);
      }
    }

    const successfulInstalls = Object.entries(installResults).filter(([_, r]) => r.success);
    const failedInstalls = Object.entries(installResults).filter(([_, r]) => !r.success);

    return {
      success: failedInstalls.length === 0,
      installResults,
      successfulInstalls: successfulInstalls.map(([m, _]) => m),
      failedInstalls: failedInstalls.map(([m, _]) => m),
      modulesInstalled: successfulInstalls.length
    };
  }

  /**
   * Test blog content creation
   */
  async testBlogContentCreation() {
    this.log('info', 'Testing blog content creation');

    const blogData = this.testContentData.blog;
    const blogResults = {};

    // Test blog post creation
    const createResult = await this.executor.executeCommandWithRetry('webkit', ['create', 'blog', blogData.title], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    blogResults.creation = {
      success: createResult.success,
      commandResult: createResult,
      blogData
    };

    // Validate blog post creation
    const expectedBlogPath = `src/routes/blog/${blogData.slug}/+page.svelte`;
    const blogExists = await this.executor.executeCommand('test', ['-f', expectedBlogPath], {
      workingDirectory: this.testProjectPath
    });

    blogResults.validation = {
      success: blogExists.success,
      expectedPath: expectedBlogPath,
      actuallyExists: blogExists.success
    };

    // Read blog content if it exists
    if (blogExists.success) {
      const readResult = await this.executor.executeCommand('cat', [expectedBlogPath], {
        workingDirectory: this.testProjectPath
      });

      blogResults.content = {
        success: readResult.success,
        content: readResult.success ? readResult.stdout : '',
        length: readResult.success ? readResult.stdout.length : 0
      };
    }

    return {
      success: createResult.success && blogExists.success,
      blogResults,
      blogData,
      contentCreated: blogExists.success
    };
  }

  /**
   * Test project content creation
   */
  async testProjectContentCreation() {
    this.log('info', 'Testing project content creation');

    const projectData = this.testContentData.project;
    const projectResults = {};

    // Test project creation
    const createResult = await this.executor.executeCommandWithRetry('webkit', ['create', 'project', projectData.title], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    projectResults.creation = {
      success: createResult.success,
      commandResult: createResult,
      projectData
    };

    // Validate project creation
    const expectedProjectPath = `src/routes/projects/${projectData.slug}/+page.svelte`;
    const projectExists = await this.executor.executeCommand('test', ['-f', expectedProjectPath], {
      workingDirectory: this.testProjectPath
    });

    projectResults.validation = {
      success: projectExists.success,
      expectedPath: expectedProjectPath,
      actuallyExists: projectExists.success
    };

    // Check if project was added to data file
    const dataPath = 'src/data/projects.ts';
    const dataExists = await this.executor.executeCommand('test', ['-f', dataPath], {
      workingDirectory: this.testProjectPath
    });

    if (dataExists.success) {
      const grepResult = await this.executor.executeCommand('grep', [projectData.title, dataPath], {
        workingDirectory: this.testProjectPath
      });

      projectResults.dataIntegration = {
        success: grepResult.success,
        foundInData: grepResult.success
      };
    }

    return {
      success: createResult.success && projectExists.success,
      projectResults,
      projectData,
      contentCreated: projectExists.success
    };
  }

  /**
   * Test case study content creation
   */
  async testCaseStudyContentCreation() {
    this.log('info', 'Testing case study content creation');

    const caseStudyData = this.testContentData['case-study'];
    const caseStudyResults = {};

    // Test case study creation
    const createResult = await this.executor.executeCommandWithRetry('webkit', ['create', 'case-study', caseStudyData.title], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    caseStudyResults.creation = {
      success: createResult.success,
      commandResult: createResult,
      caseStudyData
    };

    // Validate case study creation
    const expectedCaseStudyPath = `src/routes/case-studies/${caseStudyData.slug}/+page.svelte`;
    const caseStudyExists = await this.executor.executeCommand('test', ['-f', expectedCaseStudyPath], {
      workingDirectory: this.testProjectPath
    });

    caseStudyResults.validation = {
      success: caseStudyExists.success,
      expectedPath: expectedCaseStudyPath,
      actuallyExists: caseStudyExists.success
    };

    return {
      success: createResult.success && caseStudyExists.success,
      caseStudyResults,
      caseStudyData,
      contentCreated: caseStudyExists.success
    };
  }

  /**
   * Test testimonial content creation
   */
  async testTestimonialContentCreation() {
    this.log('info', 'Testing testimonial content creation');

    const testimonialData = this.testContentData.testimonial;
    const testimonialResults = {};

    // Test testimonial creation
    const createResult = await this.executor.executeCommandWithRetry('webkit', ['create', 'testimonial', testimonialData.name], {
      timeout: this.timeout,
      maxRetries: this.maxRetries,
      workingDirectory: this.testProjectPath
    });

    testimonialResults.creation = {
      success: createResult.success,
      commandResult: createResult,
      testimonialData
    };

    // Check if testimonial was added to data file
    const dataPath = 'src/data/testimonials.ts';
    const dataExists = await this.executor.executeCommand('test', ['-f', dataPath], {
      workingDirectory: this.testProjectPath
    });

    if (dataExists.success) {
      const grepResult = await this.executor.executeCommand('grep', [testimonialData.name, dataPath], {
        workingDirectory: this.testProjectPath
      });

      testimonialResults.dataIntegration = {
        success: grepResult.success,
        foundInData: grepResult.success
      };
    }

    return {
      success: createResult.success,
      testimonialResults,
      testimonialData,
      contentCreated: createResult.success
    };
  }

  /**
   * Test batch content creation
   */
  async testBatchContentCreation() {
    this.log('info', 'Testing batch content creation');

    const batchContent = [
      { type: 'blog', title: 'Batch Blog Post 1', slug: 'batch-blog-1' },
      { type: 'blog', title: 'Batch Blog Post 2', slug: 'batch-blog-2' },
      { type: 'project', title: 'Batch Project 1', slug: 'batch-project-1' },
      { type: 'project', title: 'Batch Project 2', slug: 'batch-project-2' }
    ];

    const batchResults = {};

    for (const content of batchContent) {
      const result = await this.executor.executeCommandWithRetry('webkit', ['create', content.type, content.title], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      batchResults[content.slug] = {
        success: result.success,
        commandResult: result,
        content
      };
    }

    const successfulCreations = Object.entries(batchResults).filter(([_, r]) => r.success);
    const failedCreations = Object.entries(batchResults).filter(([_, r]) => !r.success);

    return {
      success: failedCreations.length === 0,
      batchResults,
      successfulCreations: successfulCreations.map(([s, _]) => s),
      failedCreations: failedCreations.map(([s, _]) => s),
      totalAttempted: batchContent.length,
      successfulCount: successfulCreations.length
    };
  }

  /**
   * Validate content
   */
  async validateContent() {
    this.log('info', 'Validating created content');

    const validationResults = {};
    const expectedContent = [
      { type: 'blog', path: 'src/routes/blog/test-blog-post/+page.svelte' },
      { type: 'project', path: 'src/routes/projects/test-project/+page.svelte' },
      { type: 'case-study', path: 'src/routes/case-studies/test-case-study/+page.svelte' }
    ];

    for (const content of expectedContent) {
      const fullPath = `${this.testProjectPath}/${content.path}`;
      const exists = await this.executor.executeCommand('test', ['-f', fullPath], {
        workingDirectory: this.testProjectPath
      });

      let contentInfo = { exists: exists.success };

      if (exists.success) {
        // Check file size
        const sizeResult = await this.executor.executeCommand('wc', ['-c', fullPath], {
          workingDirectory: this.testProjectPath
        });

        contentInfo.size = sizeResult.success ? parseInt(sizeResult.stdout.trim()) : 0;

        // Check file content
        const readResult = await this.executor.executeCommand('head', ['-10', fullPath], {
          workingDirectory: this.testProjectPath
        });

        contentInfo.hasContent = readResult.success && readResult.stdout.length > 0;
        contentInfo.contentPreview = readResult.success ? readResult.stdout.substring(0, 200) : '';
      }

      validationResults[content.type] = contentInfo;
    }

    const validContent = Object.entries(validationResults).filter(([_, v]) => v.exists && v.hasContent);
    const invalidContent = Object.entries(validationResults).filter(([_, v]) => !v.exists || !v.hasContent);

    return {
      success: invalidContent.length === 0,
      validationResults,
      validContent: validContent.map(([t, _]) => t),
      invalidContent: invalidContent.map(([t, _]) => t),
      totalValidated: expectedContent.length
    };
  }

  /**
   * Test content updates
   */
  async testContentUpdates() {
    this.log('info', 'Testing content updates');

    const updateResults = {};

    // Try to update existing content (this would depend on CLI having update functionality)
    const updateCommand = 'webkit update'; // This might not exist yet
    const testBlogPath = 'src/routes/blog/test-blog-post/+page.svelte';

    // Check if update command exists
    const helpResult = await this.executor.executeCommand('webkit', ['--help'], {
      timeout: this.timeout,
      workingDirectory: this.testProjectPath
    });

    const hasUpdateCommand = helpResult.success && helpResult.stdout.includes('update');

    if (hasUpdateCommand) {
      const updateResult = await this.executor.executeCommandWithRetry('webkit', ['update', 'blog', 'Test Blog Post'], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      updateResults.update = {
        success: updateResult.success,
        commandResult: updateResult,
        hasUpdateCommand
      };
    } else {
      updateResults.update = {
        success: false,
        hasUpdateCommand: false,
        message: 'Update command not available'
      };

      this.log('info', 'Update command not available, skipping update tests');
    }

    return {
      success: !hasUpdateCommand || updateResults.update.success,
      updateResults,
      hasUpdateCommand
    };
  }

  /**
   * Test content deletion
   */
  async testContentDeletion() {
    this.log('info', 'Testing content deletion');

    const deleteResults = {};

    // Try to delete existing content (this would depend on CLI having delete functionality)
    const deleteCommand = 'webkit delete'; // This might not exist yet

    // Check if delete command exists
    const helpResult = await this.executor.executeCommand('webkit', ['--help'], {
      timeout: this.timeout,
      workingDirectory: this.testProjectPath
    });

    const hasDeleteCommand = helpResult.success && helpResult.stdout.includes('delete');

    if (hasDeleteCommand) {
      const deleteResult = await this.executor.executeCommandWithRetry('webkit', ['delete', 'blog', 'Test Blog Post'], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      deleteResults.delete = {
        success: deleteResult.success,
        commandResult: deleteResult,
        hasDeleteCommand
      };
    } else {
      deleteResults.delete = {
        success: false,
        hasDeleteCommand: false,
        message: 'Delete command not available'
      };

      this.log('info', 'Delete command not available, skipping delete tests');
    }

    return {
      success: !hasDeleteCommand || deleteResults.delete.success,
      deleteResults,
      hasDeleteCommand
    };
  }

  /**
   * Test content integration
   */
  async testContentIntegration() {
    this.log('info', 'Testing content integration');

    const integrationResults = {};

    // Test build process with content
    const buildResult = await this.executor.executeCommandWithRetry('npm', ['run', 'build'], {
      timeout: this.timeout * 2,
      maxRetries: 2,
      workingDirectory: this.testProjectPath
    });

    integrationResults.build = {
      success: buildResult.success,
      commandResult: buildResult
    };

    // Test if content appears in navigation
    const navigationPath = 'src/data/navigation.ts';
    const navigationExists = await this.executor.executeCommand('test', ['-f', navigationPath], {
      workingDirectory: this.testProjectPath
    });

    if (navigationExists.success) {
      const grepResult = await this.executor.executeCommand('grep', ['blog', navigationPath], {
        workingDirectory: this.testProjectPath
      });

      integrationResults.navigation = {
        success: grepResult.success,
        navigationFileExists: true,
        hasBlogLinks: grepResult.success
      };
    }

    return {
      success: buildResult.success,
      integrationResults,
      buildSuccessful: buildResult.success,
      navigationIntegrated: integrationResults.navigation?.success || false
    };
  }

  /**
   * Test content performance
   */
  async testContentPerformance() {
    this.log('info', 'Testing content performance');

    const performanceResults = {};

    // Measure time to read content files
    const contentFiles = [
      'src/routes/blog/test-blog-post/+page.svelte',
      'src/routes/projects/test-project/+page.svelte'
    ];

    const readTimes = [];

    for (const file of contentFiles) {
      const startTime = Date.now();
      const readResult = await this.executor.executeCommand('cat', [file], {
        timeout: this.timeout,
        workingDirectory: this.testProjectPath
      });
      const readTime = Date.now() - startTime;

      readTimes.push(readTime);
      performanceResults[file] = {
        success: readResult.success,
        readTime,
        contentLength: readResult.success ? readResult.stdout.length : 0
      };
    }

    // Calculate performance metrics
    const averageReadTime = readTimes.reduce((a, b) => a + b, 0) / readTimes.length;
    const totalContentSize = Object.values(performanceResults).reduce((sum, r) => sum + r.contentLength, 0);

    performanceResults.metrics = {
      averageReadTime,
      totalContentSize,
      throughput: averageReadTime > 0 ? totalContentSize / averageReadTime : 0
    };

    return {
      success: readTimes.every(time => time < 1000), // All reads under 1 second
      performanceResults,
      averageReadTime,
      totalContentSize
    };
  }

  /**
   * Test content export
   */
  async testContentExport() {
    this.log('info', 'Testing content export');

    const exportResults = {};

    // Check if export command exists
    const helpResult = await this.executor.executeCommand('webkit', ['--help'], {
      timeout: this.timeout,
      workingDirectory: this.testProjectPath
    });

    const hasExportCommand = helpResult.success && helpResult.stdout.includes('export');

    if (hasExportCommand) {
      const exportResult = await this.executor.executeCommandWithRetry('webkit', ['export'], {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        workingDirectory: this.testProjectPath
      });

      exportResults.export = {
        success: exportResult.success,
        commandResult: exportResult,
        hasExportCommand
      };
    } else {
      exportResults.export = {
        success: false,
        hasExportCommand: false,
        message: 'Export command not available'
      };

      this.log('info', 'Export command not available, skipping export tests');
    }

    // Test manual content export by checking data files
    const dataFiles = ['src/data/blog.ts', 'src/data/projects.ts', 'src/data/testimonials.ts'];
    const dataExportResults = {};

    for (const dataFile of dataFiles) {
      const exists = await this.executor.executeCommand('test', ['-f', dataFile], {
        workingDirectory: this.testProjectPath
      });

      if (exists.success) {
        const readResult = await this.executor.executeCommand('cat', [dataFile], {
          timeout: this.timeout,
          workingDirectory: this.testProjectPath
        });

        dataExportResults[dataFile] = {
          exists: true,
          readable: readResult.success,
          contentLength: readResult.success ? readResult.stdout.length : 0
        };
      } else {
        dataExportResults[dataFile] = {
          exists: false,
          readable: false,
          contentLength: 0
        };
      }
    }

    exportResults.dataFiles = dataExportResults;

    return {
      success: Object.values(dataExportResults).filter(d => d.exists && d.readable).length > 0,
      exportResults,
      hasExportCommand,
      dataFilesExportable: Object.values(dataExportResults).filter(d => d.exists && d.readable).length
    };
  }

  /**
   * Cleanup project
   */
  async cleanupProject() {
    this.log('info', 'Cleaning up test project');

    try {
      await this.environmentSetup.cleanupTestProjects([this.testProjectName]);
      return {
        success: true,
        cleanedProject: this.testProjectName
      };
    } catch (error) {
      this.log('warn', `Cleanup warning: ${error.message}`);
      return {
        success: false,
        error: error.message,
        cleanedProject: this.testProjectName
      };
    }
  }

  /**
   * Generate workflow result
   */
  generateWorkflowResult() {
    const successfulPhases = this.executionState.results.filter(r => r.success).length;
    const totalPhases = this.executionState.results.length;
    const successRate = totalPhases > 0 ? (successfulPhases / totalPhases) * 100 : 0;

    return {
      workflowId: this.workflowId,
      success: this.executionState.errors.length === 0,
      completed: this.executionState.completed,
      projectName: this.testProjectName,
      projectPath: this.testProjectPath,
      startTime: this.performanceMetrics.startTime,
      endTime: this.performanceMetrics.endTime,
      totalDuration: this.performanceMetrics.totalDuration,
      phaseResults: this.executionState.results,
      errors: this.executionState.errors,
      warnings: this.executionState.warnings,
      performanceMetrics: {
        totalDuration: this.performanceMetrics.totalDuration,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        phaseDurations: this.performanceMetrics.phaseDurations,
        efficiency: this.performanceMetrics.totalDuration > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / this.performanceMetrics.totalDuration) * 100
          : 0
      },
      summary: {
        totalPhases,
        successfulPhases,
        failedPhases: totalPhases - successfulPhases,
        successRate: successRate.toFixed(2),
        overallStatus: this.executionState.errors.length === 0 ? 'success' : 'failure'
      },
      metadata: {
        enableCleanup: this.enableCleanup,
        enableValidation: this.enableValidation,
        maxRetries: this.maxRetries,
        timeout: this.timeout,
        contentTypes: this.contentTypes
      }
    };
  }

  /**
   * Generate error result
   */
  generateErrorResult(error) {
    return {
      workflowId: this.workflowId,
      success: false,
      completed: false,
      projectName: this.testProjectName,
      projectPath: this.testProjectPath,
      startTime: this.performanceMetrics.startTime,
      endTime: Date.now(),
      totalDuration: Date.now() - this.performanceMetrics.startTime,
      phaseResults: this.executionState.results,
      errors: this.executionState.errors,
      warnings: this.executionState.warnings,
      performanceMetrics: {
        totalDuration: Date.now() - this.performanceMetrics.startTime,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        phaseDurations: this.performanceMetrics.phaseDurations,
        efficiency: this.performanceMetrics.cumulativeExecutionTime > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / (Date.now() - this.performanceMetrics.startTime)) * 100
          : 0
      },
      summary: {
        totalPhases: this.executionState.results.length,
        successfulPhases: this.executionState.results.filter(r => r.success).length,
        failedPhases: this.executionState.results.filter(r => !r.success).length,
        successRate: this.executionState.results.length > 0
          ? ((this.executionState.results.filter(r => r.success).length / this.executionState.results.length) * 100).toFixed(2)
          : 0,
        overallStatus: 'failure'
      },
      error: error.message,
      metadata: {
        enableCleanup: this.enableCleanup,
        enableValidation: this.enableValidation,
        maxRetries: this.maxRetries,
        timeout: this.timeout,
        failedPhase: this.executionState.currentPhase,
        contentTypes: this.contentTypes
      }
    };
  }

  /**
   * Get workflow statistics
   */
  getStatistics() {
    return {
      workflowId: this.workflowId,
      status: this.executionState.completed ? 'completed' : this.executionState.started ? 'running' : 'not_started',
      progress: this.executionState.progress,
      currentPhase: this.executionState.currentPhase,
      totalPhases: this.executionState.results.length,
      successfulPhases: this.executionState.results.filter(r => r.success).length,
      errors: this.executionState.errors.length,
      warnings: this.executionState.warnings.length,
      performance: {
        totalDuration: this.performanceMetrics.totalDuration,
        cumulativeExecutionTime: this.performanceMetrics.cumulativeExecutionTime,
        efficiency: this.performanceMetrics.totalDuration > 0
          ? (this.performanceMetrics.cumulativeExecutionTime / this.performanceMetrics.totalDuration) * 100
          : 0
      }
    };
  }

  /**
   * Log message
   */
  log(level, message, data = {}) {
    if (this.logLevel === 'debug' || level === 'error') {
      const timestamp = new Date().toISOString();
      const logEntry = {
        timestamp,
        level,
        message,
        workflowId: this.workflowId,
        phase: this.executionState.currentPhase,
        data
      };

      console.log(`[${timestamp}] [${level.toUpperCase()}] [${this.workflowId}] ${message}`, data);
      this.triggerEvent('log', logEntry);
    }
  }

  /**
   * Trigger event handlers
   */
  triggerEvent(eventName, data) {
    const handlers = this.eventHandlers[eventName];
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Event handler error for ${eventName}:`, error);
        }
      });
    }
  }

  /**
   * Register event handler
   */
  on(eventName, handler) {
    if (!this.eventHandlers[eventName]) {
      this.eventHandlers[eventName] = [];
    }
    this.eventHandlers[eventName].push(handler);
  }

  /**
   * Remove event handler
   */
  off(eventName, handler) {
    if (this.eventHandlers[eventName]) {
      const index = this.eventHandlers[eventName].indexOf(handler);
      if (index > -1) {
        this.eventHandlers[eventName].splice(index, 1);
      }
    }
  }
}

/**
 * ContentCreationWorkflow Factory
 */
export function createContentCreationWorkflow(options = {}) {
  return new ContentCreationWorkflow(options);
}

// Export for use as module
export default ContentCreationWorkflow;