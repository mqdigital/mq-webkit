/**
 * Build Command Test Suite
 * Tests the build command functionality with comprehensive validation
 */

import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { TestSuite } from '../framework/models/test-suite.js';
import { TestCase } from '../framework/models/test-case.js';
import { TestEnvironment } from '../framework/models/test-environment.js';
import { CliExecutor } from '../framework/cli-executor.js';
import { TestSession } from '../framework/test-session.js';
import { TestResultTracker } from '../framework/test-result.js';
import { TestStatus } from '../framework/enums/test-status.js';
import { TestCategory } from '../framework/enums/test-category.js';
import { TestPriority } from '../framework/enums/test-priority.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BuildCommandTestSuite extends TestSuite {
  constructor() {
    super('Build Command Tests', TestCategory.BUILD, TestPriority.HIGH);

    this.testEnvironment = new TestEnvironment();
    this.cliExecutor = new CliExecutor();
    this.testSession = new TestSession();
    this.resultTracker = new TestResultTracker();

    this.setupTestCases();
  }

  setupTestCases() {
    // Basic Build Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-001',
      name: 'Build Project - Default Configuration',
      description: 'Test basic project build with default configuration',
      category: TestCategory.BUILD,
      priority: TestPriority.CRITICAL,
      setup: async () => await this.setupTestProject('basic-build'),
      execute: async () => await this.testBasicBuild(),
      cleanup: async () => await this.cleanupTestProject('basic-build'),
      validate: (result) => this.validateBasicBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-002',
      name: 'Build Project - Development Mode',
      description: 'Test project build in development mode',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupTestProject('dev-build'),
      execute: async () => await this.testDevelopmentBuild(),
      cleanup: async () => await this.cleanupTestProject('dev-build'),
      validate: (result) => this.validateDevelopmentBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-003',
      name: 'Build Project - Production Mode',
      description: 'Test project build in production mode',
      category: TestCategory.BUILD,
      priority: TestPriority.CRITICAL,
      setup: async () => await this.setupTestProject('prod-build'),
      execute: async () => await this.testProductionBuild(),
      cleanup: async () => await this.cleanupTestProject('prod-build'),
      validate: (result) => this.validateProductionBuild(result)
    }));

    // Build Option Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-004',
      name: 'Build Project - Verbose Output',
      description: 'Test project build with verbose output',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('verbose-build'),
      execute: async () => await this.testVerboseBuild(),
      cleanup: async () => await this.cleanupTestProject('verbose-build'),
      validate: (result) => this.validateVerboseBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-005',
      name: 'Build Project - Clean Build',
      description: 'Test clean project build with cache clearing',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupTestProject('clean-build'),
      execute: async () => await this.testCleanBuild(),
      cleanup: async () => await this.cleanupTestProject('clean-build'),
      validate: (result) => this.validateCleanBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-006',
      name: 'Build Project - Watch Mode',
      description: 'Test project build in watch mode',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('watch-build'),
      execute: async () => await this.testWatchBuild(),
      cleanup: async () => await this.cleanupTestProject('watch-build'),
      validate: (result) => this.validateWatchBuild(result)
    }));

    // Build Output Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-007',
      name: 'Build Project - Output Directory',
      description: 'Test project build with custom output directory',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('output-build'),
      execute: async () => await this.testOutputBuild(),
      cleanup: async () => await this.cleanupTestProject('output-build'),
      validate: (result) => this.validateOutputBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-008',
      name: 'Build Project - Minification',
      description: 'Test project build with minification enabled',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('minify-build'),
      execute: async () => await this.testMinifiedBuild(),
      cleanup: async () => await this.cleanupTestProject('minify-build'),
      validate: (result) => this.validateMinifiedBuild(result)
    }));

    // Build Error Handling Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-009',
      name: 'Build Project - Missing Dependencies',
      description: 'Test build error handling with missing dependencies',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupBrokenProject('missing-deps'),
      execute: async () => await this.testMissingDependenciesBuild(),
      cleanup: async () => await this.cleanupTestProject('missing-deps'),
      validate: (result) => this.validateErrorHandling(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-010',
      name: 'Build Project - Invalid Configuration',
      description: 'Test build error handling with invalid configuration',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupBrokenProject('invalid-config'),
      execute: async () => await this.testInvalidConfigurationBuild(),
      cleanup: async () => await this.cleanupTestProject('invalid-config'),
      validate: (result) => this.validateErrorHandling(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-011',
      name: 'Build Project - Syntax Errors',
      description: 'Test build error handling with syntax errors',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupBrokenProject('syntax-error'),
      execute: async () => await this.testSyntaxErrorBuild(),
      cleanup: async () => await this.cleanupTestProject('syntax-error'),
      validate: (result) => this.validateErrorHandling(result)
    }));

    // Build Performance Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-012',
      name: 'Build Project - Performance Test',
      description: 'Test build performance and optimization',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('perf-build'),
      execute: async () => await this.testBuildPerformance(),
      cleanup: async () => await this.cleanupTestProject('perf-build'),
      validate: (result) => this.validateBuildPerformance(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-013',
      name: 'Build Project - Cache Performance',
      description: 'Test build cache performance and effectiveness',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('cache-build'),
      execute: async () => await this.testCachePerformance(),
      cleanup: async () => await this.cleanupTestProject('cache-build'),
      validate: (result) => this.validateCachePerformance(result)
    }));

    // Build Integration Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-014',
      name: 'Build Project - Module Integration',
      description: 'Test build with integrated modules',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupTestProjectWithModules('module-build'),
      execute: async () => await this.testModuleIntegrationBuild(),
      cleanup: async () => await this.cleanupTestProject('module-build'),
      validate: (result) => this.validateModuleIntegrationBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-015',
      name: 'Build Project - Theme Integration',
      description: 'Test build with theme integration',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProjectWithTheme('theme-build'),
      execute: async () => await this.testThemeIntegrationBuild(),
      cleanup: async () => await this.cleanupTestProject('theme-build'),
      validate: (result) => this.validateThemeIntegrationBuild(result)
    }));

    // Build Configuration Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-016',
      name: 'Build Project - Custom Configuration',
      description: 'Test build with custom configuration file',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('custom-build'),
      execute: async () => await this.testCustomConfigurationBuild(),
      cleanup: async () => await this.cleanupTestProject('custom-build'),
      validate: (result) => this.validateCustomConfigurationBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-017',
      name: 'Build Project - Environment Variables',
      description: 'Test build with environment variable configuration',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProject('env-build'),
      execute: async () => await this.testEnvironmentVariableBuild(),
      cleanup: async () => await this.cleanupTestProject('env-build'),
      validate: (result) => this.validateEnvironmentVariableBuild(result)
    }));

    // Build Asset Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-018',
      name: 'Build Project - Asset Optimization',
      description: 'Test build with asset optimization',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProjectWithAssets('asset-build'),
      execute: async () => await this.testAssetOptimizationBuild(),
      cleanup: async () => await this.cleanupTestProject('asset-build'),
      validate: (result) => this.validateAssetOptimizationBuild(result)
    }));

    this.addTestCase(new TestCase({
      id: 'BUILD-019',
      name: 'Build Project - Image Optimization',
      description: 'Test build with image optimization',
      category: TestCategory.BUILD,
      priority: TestPriority.MEDIUM,
      setup: async () => await this.setupTestProjectWithImages('image-build'),
      execute: async () => await this.testImageOptimizationBuild(),
      cleanup: async () => await this.cleanupTestProject('image-build'),
      validate: (result) => this.validateImageOptimizationBuild(result)
    }));

    // Build Deployment Tests
    this.addTestCase(new TestCase({
      id: 'BUILD-020',
      name: 'Build Project - Deployment Ready',
      description: 'Test build creates deployment-ready artifacts',
      category: TestCategory.BUILD,
      priority: TestPriority.HIGH,
      setup: async () => await this.setupTestProject('deploy-build'),
      execute: async () => await this.testDeploymentReadyBuild(),
      cleanup: async () => await this.cleanupTestProject('deploy-build'),
      validate: (result) => this.validateDeploymentReadyBuild(result)
    }));
  }

  async setupTestProject(projectName) {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), projectName);

    try {
      await fs.mkdir(projectPath, { recursive: true });

      const result = await this.cliExecutor.executeCommand('webkit', [
        'init',
        projectName,
        '--template', this.testEnvironment.getTemplateUuid('base'),
        '--dir', projectPath
      ]);

      if (result.code !== 0) {
        throw new Error(`Failed to initialize test project: ${result.stderr}`);
      }

      return { projectPath, success: true };
    } catch (error) {
      return { projectPath, success: false, error: error.message };
    }
  }

  async setupTestProjectWithModules(projectName) {
    const setup = await this.setupTestProject(projectName);

    if (setup.success) {
      const moduleResult = await this.cliExecutor.executeCommand('webkit', [
        'module', 'add', 'blog',
        '--dir', setup.projectPath
      ]);

      if (moduleResult.code !== 0) {
        throw new Error(`Failed to add blog module: ${moduleResult.stderr}`);
      }
    }

    return setup;
  }

  async setupTestProjectWithTheme(projectName) {
    const setup = await this.setupTestProject(projectName);

    if (setup.success) {
      const themeResult = await this.cliExecutor.executeCommand('webkit', [
        'template', 'install', this.testEnvironment.getTemplateUuid('daisyui'),
        '--dir', setup.projectPath
      ]);

      if (themeResult.code !== 0) {
        throw new Error(`Failed to install theme: ${themeResult.stderr}`);
      }
    }

    return setup;
  }

  async setupTestProjectWithAssets(projectName) {
    const setup = await this.setupTestProject(projectName);

    if (setup.success) {
      const assetsDir = path.join(setup.projectPath, 'static', 'assets');
      await fs.mkdir(assetsDir, { recursive: true });

      await fs.writeFile(
        path.join(assetsDir, 'style.css'),
        'body { margin: 0; font-family: sans-serif; }'
      );

      await fs.writeFile(
        path.join(assetsDir, 'script.js'),
        'console.log("Asset loaded");'
      );
    }

    return setup;
  }

  async setupTestProjectWithImages(projectName) {
    const setup = await this.setupTestProject(projectName);

    if (setup.success) {
      const imagesDir = path.join(setup.projectPath, 'static', 'images');
      await fs.mkdir(imagesDir, { recursive: true });

      await fs.writeFile(
        path.join(imagesDir, 'test.png'),
        Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAI9jU/dfQAAAABJRU5ErkJggg==', 'base64')
      );
    }

    return setup;
  }

  async setupBrokenProject(projectName) {
    const setup = await this.setupTestProject(projectName);

    if (setup.success) {
      switch (projectName) {
        case 'missing-deps':
          await fs.writeFile(
            path.join(setup.projectPath, 'package.json'),
            JSON.stringify({ name: 'broken-project', version: '1.0.0' }, null, 2)
          );
          break;

        case 'invalid-config':
          await fs.writeFile(
            path.join(setup.projectPath, 'svelte.config.js'),
            'invalid javascript code {'
          );
          break;

        case 'syntax-error':
          const appFile = path.join(setup.projectPath, 'src', 'routes', '+page.svelte');
          await fs.writeFile(appFile, '<script>\n  let x = \n</script>\n<h1>Broken</h1>');
          break;
      }
    }

    return setup;
  }

  async cleanupTestProject(projectName) {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), projectName);

    try {
      await fs.rm(projectPath, { recursive: true, force: true });
    } catch (error) {
      console.warn(`Failed to cleanup test project: ${error.message}`);
    }
  }

  async testBasicBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'basic-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testDevelopmentBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'dev-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--mode', 'development',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testProductionBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'prod-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--mode', 'production',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testVerboseBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'verbose-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--verbose',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testCleanBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'clean-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--clean',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testWatchBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'watch-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--watch',
      '--dir', projectPath
    ], { timeout: 5000 });

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testOutputBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'output-build');
    const customOutput = path.join(projectPath, 'dist');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--output', customOutput,
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: customOutput
    };
  }

  async testMinifiedBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'minify-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--minify',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testMissingDependenciesBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'missing-deps');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testInvalidConfigurationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'invalid-config');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testSyntaxErrorBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'syntax-error');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testBuildPerformance() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'perf-build');

    const startTime = Date.now();
    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);
    const endTime = Date.now();

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build'),
      buildTime: endTime - startTime
    };
  }

  async testCachePerformance() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'cache-build');

    const firstBuild = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    const secondBuildStart = Date.now();
    const secondBuild = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);
    const secondBuildEnd = Date.now();

    return {
      firstBuild,
      secondBuild,
      projectPath,
      buildDir: path.join(projectPath, 'build'),
      cachedBuildTime: secondBuildEnd - secondBuildStart
    };
  }

  async testModuleIntegrationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'module-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testThemeIntegrationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'theme-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testCustomConfigurationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'custom-build');

    const config = {
      build: {
        outDir: 'custom-dist',
        minify: true,
        sourcemap: true
      }
    };

    await fs.writeFile(
      path.join(projectPath, 'webkit.config.js'),
      `export default ${JSON.stringify(config, null, 2)};`
    );

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--config', path.join(projectPath, 'webkit.config.js'),
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'custom-dist')
    };
  }

  async testEnvironmentVariableBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'env-build');

    const env = {
      ...process.env,
      WEBKIT_BUILD_MODE: 'production',
      WEBKIT_MINIFY: 'true'
    };

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--dir', projectPath
    ], { env });

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testAssetOptimizationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'asset-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--optimize',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testImageOptimizationBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'image-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--optimize-images',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  async testDeploymentReadyBuild() {
    const projectPath = path.join(this.testEnvironment.getBaseDir(), 'deploy-build');

    const result = await this.cliExecutor.executeCommand('webkit', [
      'build',
      '--deploy',
      '--dir', projectPath
    ]);

    return {
      result,
      projectPath,
      buildDir: path.join(projectPath, 'build')
    };
  }

  validateBasicBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('Build completed') &&
                  buildResult.stdout.includes('Time:');

    return {
      passed,
      message: passed ?
        'Basic build completed successfully' :
        `Build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateDevelopmentBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('development mode') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Development build completed successfully' :
        `Development build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateProductionBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('production mode') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Production build completed successfully' :
        `Production build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateVerboseBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('verbose') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Verbose build completed successfully' :
        `Verbose build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateCleanBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('clean') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Clean build completed successfully' :
        `Clean build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateWatchBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 ||
                  buildResult.stdout.includes('watch') ||
                  buildResult.stdout.includes('waiting for changes');

    return {
      passed,
      message: passed ?
        'Watch build started successfully' :
        `Watch build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateOutputBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('custom output') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Output build completed successfully' :
        `Output build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateMinifiedBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('minified') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Minified build completed successfully' :
        `Minified build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateErrorHandling(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code !== 0 &&
                  (buildResult.stderr.includes('error') ||
                   buildResult.stderr.includes('Error') ||
                   buildResult.stderr.includes('failed'));

    return {
      passed,
      message: passed ?
        'Error handling worked correctly' :
        `Expected build to fail but it succeeded with code ${buildResult.code}`
    };
  }

  validateBuildPerformance(result) {
    const { result: buildResult, buildTime } = result;

    const passed = buildResult.code === 0 && buildTime < 30000;

    return {
      passed,
      message: passed ?
        `Build completed in ${buildTime}ms (acceptable)` :
        `Build performance issue: ${buildTime}ms or build failed`
    };
  }

  validateCachePerformance(result) {
    const { firstBuild, secondBuild, cachedBuildTime } = result;

    const passed = firstBuild.code === 0 &&
                  secondBuild.code === 0 &&
                  cachedBuildTime < 10000;

    return {
      passed,
      message: passed ?
        `Cached build completed in ${cachedBuildTime}ms (good performance)` :
        `Cache performance issue or build failed`
    };
  }

  validateModuleIntegrationBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('module') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Module integration build completed successfully' :
        `Module integration build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateThemeIntegrationBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('theme') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Theme integration build completed successfully' :
        `Theme integration build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateCustomConfigurationBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('custom') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Custom configuration build completed successfully' :
        `Custom configuration build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateEnvironmentVariableBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('environment') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Environment variable build completed successfully' :
        `Environment variable build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateAssetOptimizationBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('optimize') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Asset optimization build completed successfully' :
        `Asset optimization build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateImageOptimizationBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('image') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Image optimization build completed successfully' :
        `Image optimization build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }

  validateDeploymentReadyBuild(result) {
    const { result: buildResult, buildDir } = result;

    const passed = buildResult.code === 0 &&
                  buildResult.stdout.includes('deploy') &&
                  buildResult.stdout.includes('Build completed');

    return {
      passed,
      message: passed ?
        'Deployment ready build completed successfully' :
        `Deployment ready build failed with code ${buildResult.code}: ${buildResult.stderr}`
    };
  }
}

export { BuildCommandTestSuite };