/**
 * WebKit CLI Testing Framework - Usage Examples and Tutorials
 *
 * Comprehensive examples and tutorials demonstrating the WebKit CLI testing framework
 * capabilities and best practices.
 *
 * @version 1.0.0
 * @author WebKit CLI Team
 */

import { TestEngine } from '../core/test-engine.js';
import { TestWorkflowEngine } from '../workflow/test-workflow-engine.js';
import { TestReporter } from '../reporting/test-reporter.js';
import { PerformanceAnalyzer } from '../analysis/performance-analyzer.js';
import { CoverageAnalyzer } from '../analysis/coverage-analyzer.js';
import { DataVisualizer } from '../visualization/data-visualizer.js';
import { TestInsights } from '../insights/test-insights.js';

export const UsageExamples = {
  // Basic Examples
  basic: {
    simpleTest: {
      title: 'Simple CLI Command Test',
      description: 'Basic test that executes a CLI command and validates the result',
      code: `import { TestEngine } from '../framework/core/test-engine.js';

// Create test engine instance
const engine = new TestEngine({
  verbose: true,
  timeout: 10000
});

// Define a simple test
const testDefinition = {
  name: 'CLI Version Command',
  command: 'webkit --version',
  expected: {
    exitCode: 0,
    output: /webkit\\s+\\d+\\.\\d+\\.\\d+/,  // Should match version pattern
    duration: '<1000ms'  // Should complete within 1 second
  },
  setup: async () => {
    // Optional setup code
    console.log('Starting CLI version test...');
  },
  cleanup: async () => {
    // Optional cleanup code
    console.log('CLI version test completed.');
  }
};

// Execute the test
try {
  const result = await engine.runTest(testDefinition);

  if (result.status === 'passed') {
    console.log('✅ Test passed!');
    console.log('Duration:', result.duration, 'ms');
    console.log('Output:', result.output);
  } else {
    console.log('❌ Test failed:', result.error);
  }
} catch (error) {
  console.error('Test execution error:', error);
}`,
      explanation: 'This example demonstrates the most basic usage of the TestEngine. It executes a CLI command, validates the exit code and output format, and includes optional setup/teardown hooks.'
    },

    multipleTests: {
      title: 'Running Multiple Tests',
      description: 'Execute multiple tests in parallel with comprehensive reporting',
      code: `import { TestEngine } from '../framework/core/test-engine.js';
import { TestReporter } from '../framework/reporting/test-reporter.js';

const engine = new TestEngine({ parallel: 3 });
const reporter = new TestReporter({
  outputDir: './test-reports',
  format: ['json', 'html']
});

// Define multiple tests
const testSuite = [
  {
    name: 'Help Command',
    command: 'webkit --help',
    expected: {
      exitCode: 0,
      output: /Usage:\\s+webkit\\s+<command>/
    }
  },
  {
    name: 'List Templates',
    command: 'webkit template list',
    expected: {
      exitCode: 0,
      output: /Available\\s+templates/
    }
  },
  {
    name: 'Invalid Command',
    command: 'webkit invalid-command',
    expected: {
      exitCode: 1,
      output: /error:\\s+unknown\\s+command/i
    }
  }
];

// Run all tests
try {
  console.log('Running test suite...');
  const results = await engine.runTests(testSuite);

  // Add results to reporter
  results.forEach(result => {
    reporter.addTestResult(result);
  });

  // Generate reports
  const reports = reporter.generateReports();
  console.log('Reports generated:', reports);

  // Print summary
  const summary = reporter.getSummary();
  console.log('\\n📊 Test Summary:');
  console.log(\`Total: \${summary.totalTests}, Passed: \${summary.passed}, Failed: \${summary.failed}\`);
  console.log(\`Success Rate: \${summary.successRate.toFixed(1)}%\`);

} catch (error) {
  console.error('Test suite execution error:', error);
}`,
      explanation: 'This example shows how to run multiple tests in parallel and generate comprehensive reports. The TestReporter collects all results and generates output in multiple formats.'
    },

    validationTest: {
      title: 'Advanced Validation Test',
      description: 'Test with complex validation criteria including file system checks',
      code: `import { TestEngine } from '../framework/core/test-engine.js';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

const engine = new TestEngine();

const projectTest = {
  name: 'Project Initialization Test',
  command: 'webkit init test-project --template business',
  expected: {
    exitCode: 0,
    files: [
      'package.json',
      'svelte.config.js',
      'tailwind.config.js',
      'src/routes/+page.svelte',
      'src/lib/components/Header.svelte'
    ],
    json: {
      'package.json': {
        name: 'test-project',
        type: 'module',
        scripts: {
          dev: 'vite dev',
          build: 'vite build',
          preview: 'vite preview'
        }
      }
    },
    custom: async (result) => {
      // Custom validation logic
      const packagePath = join(result.workingDir, 'package.json');
      if (!existsSync(packagePath)) {
        return { passed: false, message: 'package.json not found' };
      }

      const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
      if (!packageJson.dependencies || !packageJson.dependencies.webkit) {
        return { passed: false, message: 'webkit dependency not found' };
      }

      return { passed: true, message: 'All custom validations passed' };
    }
  }
};

try {
  const result = await engine.runTest(projectTest);
  console.log('Project test result:', result.status);

  if (result.validations) {
    result.validations.forEach(validation => {
      console.log(\`- \${validation.type}: \${validation.passed ? '✅' : '❌'} \${validation.message}\`);
    });
  }
} catch (error) {
  console.error('Project test error:', error);
}`,
      explanation: 'This example demonstrates advanced validation capabilities including file existence checks, JSON structure validation, and custom validation functions.'
    }
  },

  // Workflow Examples
  workflows: {
    multiStepWorkflow: {
      title: 'Multi-Step CLI Workflow',
      description: 'Orchestrate complex multi-command workflows with state management',
      code: `import { TestWorkflowEngine } from '../framework/workflow/test-workflow-engine.js';
import { TestReporter } from '../framework/reporting/test-reporter.js';

const workflowEngine = new TestWorkflowEngine({
  continueOnError: false,
  verbose: true
});

const reporter = new TestReporter({
  outputDir: './workflow-reports'
});

// Define a complete project creation workflow
const projectCreationWorkflow = {
  name: 'Complete Project Setup with Blog Module',
  description: 'Initialize a project and add multiple modules',
  workingDir: './test-output',
  steps: [
    {
      name: 'Initialize Business Project',
      command: 'webkit init my-business --template business',
      validation: {
        exitCode: 0,
        files: ['package.json', 'src/lib/components/Header.svelte'],
        timeout: 30000
      },
      timeout: 45000,
      retries: 2
    },
    {
      name: 'Navigate to Project Directory',
      command: 'cd my-business',
      validation: {
        exitCode: 0
      },
      checkpoint: true  // Save state after this step
    },
    {
      name: 'Add Blog Module',
      command: 'webkit add blog',
      validation: {
        exitCode: 0,
        files: ['src/lib/components/blog/', 'src/routes/blog/'],
        output: /Blog\\s+module\\s+added\\s+successfully/i
      },
      dependsOn: ['Navigate to Project Directory']
    },
    {
      name: 'Add Case Studies Module',
      command: 'webkit add case-studies',
      validation: {
        exitCode: 0,
        files: ['src/lib/components/case-studies/', 'src/routes/case-studies/']
      },
      dependsOn: ['Navigate to Project Directory']
    },
    {
      name: 'Install Dependencies',
      command: 'npm install',
      validation: {
        exitCode: 0,
        duration: '<60000ms'
      },
      timeout: 120000
    },
    {
      name: 'Build Project',
      command: 'npm run build',
      validation: {
        exitCode: 0,
        files: ['dist/', '.svelte-kit/'],
        output: /build\\s+completed/i
      },
      timeout: 120000
    },
    {
      name: 'Start Development Server',
      command: 'npm run dev &',
      validation: {
        exitCode: 0,
        output: /Local:\\s+http:\\/\\/localhost:\\d+/i
      },
      timeout: 15000,
      background: true
    },
    {
      name: 'Wait for Server',
      command: 'sleep 5',
      validation: { exitCode: 0 },
      timeout: 10000
    },
    {
      name: 'Test Application Health',
      command: 'curl -f http://localhost:5173 || echo "Server not ready"',
      validation: {
        exitCode: [0, 1]  // Allow exit code 1 (server not ready)
      }
    }
  ],
  hooks: {
    onStepStart: (step) => {
      console.log(\`🚀 Starting step: \${step.name}\`);
    },
    onStepComplete: (step, result) => {
      console.log(\`✅ Completed step: \${step.name} (\${result.duration}ms)\`);
    },
    onStepError: (step, error) => {
      console.error(\`❌ Step failed: \${step.name} - \${error.message}\`);
    },
    onWorkflowComplete: (result) => {
      console.log(\`🎉 Workflow completed in \${result.duration}ms\`);
    }
  }
};

// Execute the workflow
try {
  console.log('Starting project creation workflow...');
  const result = await workflowEngine.executeWorkflow(projectCreationWorkflow);

  // Add result to reporter
  reporter.addTestResult({
    name: projectCreationWorkflow.name,
    status: result.status === 'completed' ? 'passed' : 'failed',
    duration: result.duration,
    category: 'workflow',
    metadata: {
      steps: result.steps.length,
      passedSteps: result.steps.filter(s => s.status === 'completed').length,
      failedSteps: result.steps.filter(s => s.status === 'failed').length
    }
  });

  // Generate report
  const reports = reporter.generateReports();
  console.log('Workflow reports generated:', reports);

  // Print workflow summary
  console.log('\\n📋 Workflow Summary:');
  console.log(\`Status: \${result.status}\`);
  console.log(\`Duration: \${(result.duration / 1000).toFixed(2)}s\`);
  console.log(\`Steps: \${result.steps.length}\`);
  console.log(\`Checkpoints: \${result.checkpoints?.length || 0}\`);

} catch (error) {
  console.error('Workflow execution error:', error);
}`,
      explanation: 'This example demonstrates a complex multi-step workflow for creating a complete WebKit project. It includes dependency management, checkpoints, background processes, and comprehensive validation.'
    },

    conditionalWorkflow: {
      title: 'Conditional Workflow Execution',
      description: 'Workflows with conditional logic and branching paths',
      code: `import { TestWorkflowEngine } from '../framework/workflow/test-workflow-engine.js';

const workflowEngine = new TestWorkflowEngine();

const conditionalWorkflow = {
  name: 'Conditional Module Installation',
  description: 'Install modules based on project requirements',
  steps: [
    {
      name: 'Check Project Type',
      command: 'cat package.json | grep -o "\\"type\\": \\".*\\""',
      validation: {
        exitCode: 0
      },
      outputProcessing: (output) => {
        // Extract project type from output
        const match = output.match(/"type":\\s*"([^"]+)"/);
        return match ? match[1] : 'module';
      }
    },
    {
      name: 'Install Blog Module (if needed)',
      command: 'webkit add blog',
      condition: (context) => {
        // Only install blog module for business/e-commerce projects
        const projectType = context.getStepResult('Check Project Type');
        return ['business', 'ecommerce'].includes(projectType);
      },
      validation: {
        exitCode: 0
      }
    },
    {
      name: 'Install Portfolio Module (if needed)',
      command: 'webkit add portfolio',
      condition: (context) => {
        // Only install portfolio module for portfolio/personal projects
        const projectType = context.getStepResult('Check Project Type');
        return ['portfolio', 'personal'].includes(projectType);
      },
      validation: {
        exitCode: 0
      }
    },
    {
      name: 'Validate Module Installation',
      command: 'ls src/lib/components/',
      validation: {
        exitCode: 0,
        custom: (result) => {
          const projectType = result.workflowContext.getStepResult('Check Project Type');
          const expectedModules = ['business', 'ecommerce'].includes(projectType)
            ? ['blog']
            : ['portfolio', 'personal'].includes(projectType)
              ? ['portfolio']
              : [];

          const hasExpectedModules = expectedModules.every(module =>
            result.output.includes(module)
          );

          return {
            passed: hasExpectedModules,
            message: hasExpectedModules
              ? 'Correct modules installed for project type'
              : 'Unexpected or missing modules'
          };
        }
      }
    }
  ]
};

try {
  const result = await workflowEngine.executeWorkflow(conditionalWorkflow);
  console.log('Conditional workflow completed:', result.status);
} catch (error) {
  console.error('Conditional workflow error:', error);
}`,
      explanation: 'This example shows how to create workflows with conditional logic. Steps can be executed based on previous results, allowing for dynamic test scenarios.'
    }
  },

  // Performance Testing Examples
  performance: {
    performanceProfiling: {
      title: 'Performance Profiling and Analysis',
      description: 'Detailed performance analysis with profiling and benchmarks',
      code: `import { PerformanceAnalyzer } from '../framework/analysis/performance-analyzer.js';
import { TestEngine } from '../framework/core/test-engine.js';

const analyzer = new PerformanceAnalyzer({
  thresholds: {
    critical: 10000,  // 10 seconds
    warning: 5000,   // 5 seconds
    optimal: 1000    // 1 second
  },
  trackMemory: true,
  trackCPU: true,
  enableProfiling: true
});

const engine = new TestEngine();

async function runPerformanceTests() {
  console.log('Starting performance analysis...');

  // Test 1: CLI initialization performance
  const initProfile = analyzer.startProfiling('cli-init', {
    testType: 'command',
    expectedDuration: 3000
  });

  try {
    const initResult = await engine.runTest({
      name: 'CLI Init Performance',
      command: 'webkit init perf-test-project --template minimal',
      expected: {
        exitCode: 0,
        duration: '<5000ms'
      },
      timeout: 15000
    });

    // Add checkpoints during execution
    analyzer.addCheckpoint('cli-init', 'project_files_created');
    analyzer.addCheckpoint('cli-init', 'dependencies_installed');
    analyzer.addCheckpoint('cli-init', 'build_complete');

    const initAnalysis = analyzer.endProfiling('cli-init', {
      result: initResult.status,
      fileCount: 15,  // Expected file count
      testDuration: initResult.duration
    });

    console.log('📊 CLI Init Performance Analysis:');
    console.log(\`Status: \${initAnalysis.performance.status}\`);
    console.log(\`Duration: \${initAnalysis.performance.duration}ms\`);
    console.log(\`Memory Usage: \${initAnalysis.memory ? initAnalysis.memory.memoryDelta : 'N/A'}\`);

    if (initAnalysis.recommendations.length > 0) {
      console.log('\\n💡 Recommendations:');
      initAnalysis.recommendations.forEach(rec => {
        console.log(\`- \${rec.title}: \${rec.description}\`);
      });
    }

  } catch (error) {
    console.error('CLI Init performance test failed:', error);
    analyzer.endProfiling('cli-init', { error: error.message });
  }

  // Test 2: Module installation performance
  const moduleProfile = analyzer.startProfiling('module-installation', {
    testType: 'module',
    modules: ['blog', 'case-studies', 'projects']
  });

  try {
    // Test multiple module installations
    const modules = ['blog', 'case-studies', 'projects'];
    for (const module of modules) {
      await engine.runTest({
        name: \`Add \${module} Module\`,
        command: \`cd perf-test-project && webkit add \${module}\`,
        expected: {
          exitCode: 0,
          duration: '<3000ms'
        },
        timeout: 10000
      });

      analyzer.addCheckpoint('module-installation', \`\${module}_installed\`);
    }

    const moduleAnalysis = analyzer.endProfiling('module-installation', {
      modulesInstalled: modules.length,
      totalFiles: 45  // Expected total files
    });

    console.log('\\n📊 Module Installation Performance:');
    console.log(\`Status: \${moduleAnalysis.performance.status}\`);
    console.log(\`Average Module Time: \${(moduleAnalysis.performance.duration / modules.length).toFixed(2)}ms\`);

  } catch (error) {
    console.error('Module installation performance test failed:', error);
    analyzer.endProfiling('module-installation', { error: error.message });
  }

  // Test 3: Build performance
  const buildProfile = analyzer.startProfiling('build-performance', {
    testType: 'build',
    projectType: 'full'
  });

  try {
    const buildResult = await engine.runTest({
      name: 'Project Build Performance',
      command: 'cd perf-test-project && npm run build',
      expected: {
        exitCode: 0,
        duration: '<30000ms'
      },
      timeout: 60000
    });

    const buildAnalysis = analyzer.endProfiling('build-performance', {
      buildSuccessful: buildResult.status === 'passed',
      buildDuration: buildResult.duration
    });

    console.log('\\n📊 Build Performance Analysis:');
    console.log(\`Status: \${buildAnalysis.performance.status}\`);
    console.log(\`Build Duration: \${buildAnalysis.performance.duration}ms\`);

  } catch (error) {
    console.error('Build performance test failed:', error);
    analyzer.endProfiling('build-performance', { error: error.message });
  }

  // Generate comprehensive performance report
  console.log('\\n📈 Generating performance report...');
  const report = analyzer.generateReport();

  console.log('\\n📊 Performance Summary:');
  console.log(\`Total Profiles: \${report.summary.totalProfiles}\`);
  console.log(\`Average Duration: \${report.summary.averageDuration}\`);
  console.log(\`Network Requests: \${report.summary.networkRequests}\`);

  if (report.recommendations.length > 0) {
    console.log('\\n🎯 Overall Recommendations:');
    report.recommendations.forEach((rec, index) => {
      console.log(\`\${index + 1}. \${rec.title} (\${rec.priority}): \${rec.description}\`);
    });
  }
}

// Run performance tests
runPerformanceTests().catch(console.error);`,
      explanation: 'This example demonstrates comprehensive performance testing with profiling, checkpoints, and detailed analysis. It tracks memory usage, CPU usage, and provides recommendations for optimization.'
    },

    benchmarkComparison: {
      title: 'Benchmark Testing and Comparison',
      description: 'Compare performance against historical benchmarks',
      code: `import { PerformanceAnalyzer } from '../framework/analysis/performance-analyzer.js';

const analyzer = new PerformanceAnalyzer({
  enableProfiling: true,
  benchmarkComparison: true
});

async function runBenchmarkTests() {
  const testScenarios = [
    {
      name: 'cold_start',
      description: 'First execution after system start',
      iterations: 5
    },
    {
      name: 'warm_start',
      description: 'Subsequent executions with cached data',
      iterations: 10
    },
    {
      name: 'load_test',
      description: 'Performance under concurrent load',
      iterations: 20,
      concurrent: true
    }
  ];

  for (const scenario of testScenarios) {
    console.log(\`\\n🏃 Running benchmark: \${scenario.description}\`);

    const results = [];

    for (let i = 0; i < scenario.iterations; i++) {
      const profile = analyzer.startProfiling(\`\${scenario.name}_iteration_\${i}\`, {
        scenario: scenario.name,
        iteration: i + 1
      });

      try {
        // Execute the test scenario
        const startTime = performance.now();

        // Simulate CLI command execution
        await executeCliCommand('webkit init benchmark-project');
        await executeCliCommand('cd benchmark-project && webkit add blog');
        await executeCliCommand('cd benchmark-project && npm run build');

        const endTime = performance.now();
        const duration = endTime - startTime;

        results.push(duration);

        analyzer.endProfiling(\`\${scenario.name}_iteration_\${i}\`, {
          duration: duration,
          success: true
        });

      } catch (error) {
        analyzer.endProfiling(\`\${scenario.name}_iteration_\${i}\`, {
          duration: 0,
          success: false,
          error: error.message
        });
      }

      // Add delay between iterations for concurrent tests
      if (scenario.concurrent && i < scenario.iterations - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // Calculate statistics
    const validResults = results.filter(r => r > 0);
    const avgDuration = validResults.reduce((a, b) => a + b, 0) / validResults.length;
    const minDuration = Math.min(...validResults);
    const maxDuration = Math.max(...validResults);
    const stdDev = calculateStandardDeviation(validResults);

    console.log(\`📊 \${scenario.name} Results (\${validResults.length}/\${scenario.iterations} successful):\`);
    console.log(\`   Average: \${avgDuration.toFixed(2)}ms\`);
    console.log(\`   Min: \${minDuration.toFixed(2)}ms\`);
    console.log(\`   Max: \${maxDuration.toFixed(2)}ms\`);
    console.log(\`   Std Dev: \${stdDev.toFixed(2)}ms\`);

    // Compare with benchmarks
    const benchmark = analyzer.getBenchmark(scenario.name);
    if (benchmark) {
      const comparison = analyzer.compareWithBenchmark(avgDuration, benchmark);
      console.log(\`📈 Benchmark Comparison:\`);
      console.log(\`   Previous Average: \${comparison.previous}\`);
      console.log(\`   Current Average: \${comparison.current}\`);
      console.log(\`   Change: \${comparison.change}\`);
      console.log(\`   Status: \${comparison.status.toUpperCase()}\`);
    }
  }

  // Generate comprehensive benchmark report
  const report = analyzer.generateReport();

  console.log('\\n📋 Benchmark Summary:');
  console.log(\`Total Test Scenarios: \${testScenarios.length}\`);
  console.log(\`Successful Executions: \${report.summary.totalProfiles}\`);

  if (report.benchmarks && report.benchmarks.length > 0) {
    console.log('\\n🏆 Benchmark Trends:');
    report.benchmarks.forEach(benchmark => {
      console.log(\`   \${benchmark.id}: \${benchmark.trend} (avg: \${benchmark.average})\`);
    });
  }
}

// Helper function to calculate standard deviation
function calculateStandardDeviation(values) {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDifferences = values.map(value => Math.pow(value - mean, 2));
  const avgSquaredDiff = squaredDifferences.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquaredDiff);
}

// Helper function to simulate CLI command execution
async function executeCliCommand(command) {
  // In a real implementation, this would execute the actual CLI command
  // For this example, we'll simulate execution with variable timing
  const baseTime = 1000; // Base execution time in ms
  const variation = Math.random() * 500; // Random variation
  const executionTime = baseTime + variation;

  await new Promise(resolve => setTimeout(resolve, executionTime));

  // Simulate occasional failures
  if (Math.random() < 0.05) { // 5% failure rate
    throw new Error('Command execution failed');
  }
}

// Run benchmark tests
runBenchmarkTests().catch(console.error);`,
      explanation: 'This example demonstrates benchmark testing with statistical analysis, historical comparison, and trend tracking. It runs multiple iterations of different scenarios and provides detailed performance metrics.'
    }
  },

  // Coverage Analysis Examples
  coverage: {
    coverageAnalysis: {
      title: 'Test Coverage Analysis',
      description: 'Comprehensive code coverage analysis with instrumentation',
      code: `import { CoverageAnalyzer } from '../framework/analysis/coverage-analyzer.js';
import { TestEngine } from '../framework/core/test-engine.js';

const analyzer = new CoverageAnalyzer({
  sourceDir: './src',
  testDir: './tests',
  outputDir: './coverage-reports',
  thresholds: {
    statement: 85,
    branch: 80,
    function: 90,
    line: 85
  },
  includePatterns: ['**/*.js', '**/*.ts'],
  excludePatterns: ['**/*.test.js', '**/node_modules/**'],
  trackComplexity: true,
  trackDependencies: true
});

const engine = new TestEngine();

async function runCoverageAnalysis() {
  console.log('🔍 Starting coverage analysis...');

  try {
    // Step 1: Instrument source files
    console.log('📝 Instrumenting source files...');
    await analyzer.instrumentFiles();
    console.log(\`✅ Instrumented \${analyzer.instrumentedFiles.size} files\`);

    // Step 2: Run tests to collect coverage data
    console.log('\\n🧪 Running test suite...');
    const testSuite = [
      {
        name: 'CLI Commands Coverage',
        command: 'node test-runner.js cli-commands',
        expected: { exitCode: 0 }
      },
      {
        name: 'Module Installation Coverage',
        command: 'node test-runner.js module-installation',
        expected: { exitCode: 0 }
      },
      {
        name: 'Template Processing Coverage',
        command: 'node test-runner.js template-processing',
        expected: { exitCode: 0 }
      }
    ];

    for (const test of testSuite) {
      try {
        const result = await engine.runTest(test);
        console.log(\`✅ \${test.name}: \${result.status}\`);
      } catch (error) {
        console.error(\`❌ \${test.name}: \${error.message}\`);
      }
    }

    // Step 3: Collect and analyze coverage data
    console.log('\\n📊 Collecting coverage data...');
    await analyzer.collectCoverageData();

    // Step 4: Calculate complexity and dependency analysis
    console.log('🔬 Analyzing code complexity...');
    await analyzer.calculateComplexity();
    await analyzer.analyzeDependencies();

    // Step 5: Generate comprehensive analysis
    console.log('📈 Generating coverage analysis...');
    const analysis = await analyzer.analyze();

    // Display results
    console.log('\\n📊 Coverage Analysis Results:');
    console.log(\`Files: \${analysis.summary.files.covered}/\${analysis.summary.files.total} (\${analysis.summary.files.percentage.toFixed(1)}%)\`);
    console.log(\`Statements: \${analysis.summary.statements.covered}/\${analysis.summary.statements.total} (\${analysis.summary.statements.percentage.toFixed(1)}%)\`);
    console.log(\`Branches: \${analysis.summary.branches.covered}/\${analysis.summary.branches.total} (\${analysis.summary.branches.percentage.toFixed(1)}%)\`);
    console.log(\`Functions: \${analysis.summary.functions.covered}/\${analysis.summary.functions.total} (\${analysis.summary.functions.percentage.toFixed(1)}%)\`);
    console.log(\`Lines: \${analysis.summary.lines.covered}/\${analysis.summary.lines.total} (\${analysis.summary.lines.percentage.toFixed(1)}%)\`);

    // Check threshold compliance
    console.log('\\n🎯 Threshold Compliance:');
    const thresholds = analysis.thresholds;
    Object.entries(thresholds).forEach(([metric, threshold]) => {
      const status = threshold.passed ? '✅' : '❌';
      console.log(\`  \${status} \${metric}: \${threshold.current.toFixed(1)}% (threshold: \${threshold.threshold}%)\`);
    });

    // Display complexity analysis
    if (analysis.complexity) {
      console.log('\\n🔧 Complexity Analysis:');
      console.log(\`Average Complexity: \${analysis.complexity.average.toFixed(2)}\`);
      console.log(\`Max Complexity: \${analysis.complexity.max}\`);

      if (analysis.complexity.highComplexityFiles.length > 0) {
        console.log('\\n⚠️  High Complexity Files:');
        analysis.complexity.highComplexityFiles.slice(0, 5).forEach(file => {
          console.log(\`  - \${file.path}: \${file.complexity}\`);
        });
      }
    }

    // Display dependency analysis
    if (analysis.dependencies) {
      console.log('\\n🔗 Dependency Analysis:');
      console.log(\`Average Dependencies: \${analysis.dependencies.averageDependencies}\`);
      console.log(\`Dependency Coverage: \${analysis.dependencies.dependencyCoverage}\`);

      if (analysis.dependencies.circularDependencies.length > 0) {
        console.log('\\n🔄 Circular Dependencies:');
        analysis.dependencies.circularDependencies.forEach(dep => {
          console.log(\`  - \${dep.from} → \${dep.to}\`);
        });
      }
    }

    // Show uncovered files
    const uncoveredFiles = analyzer.getUncoveredFiles();
    if (uncoveredFiles.length > 0) {
      console.log('\\n📁 Uncovered Files:');
      uncoveredFiles.slice(0, 10).forEach(file => {
        console.log(\`  - \${file}\`);
      });
      if (uncoveredFiles.length > 10) {
        console.log(\`  ... and \${uncoveredFiles.length - 10} more\`);
      }
    }

    // Show low coverage files
    const lowCoverageFiles = analyzer.getLowCoverageFiles(50);
    if (lowCoverageFiles.length > 0) {
      console.log('\\n📉 Low Coverage Files (< 50%):');
      lowCoverageFiles.slice(0, 5).forEach(file => {
        console.log(\`  - \${file.path}: \${file.coverage.toFixed(1)}%\`);
      });
    }

    // Display recommendations
    if (analysis.recommendations.length > 0) {
      console.log('\\n💡 Recommendations:');
      analysis.recommendations.forEach((rec, index) => {
        console.log(\`  \${index + 1}. \${rec.title} (\${rec.priority}):\`);
        console.log(\`     \${rec.description}\`);
      });
    }

    // Generate reports
    console.log('\\n📄 Generating reports...');
    await analyzer.generateReports(analysis);

    console.log('\\n✅ Coverage analysis completed successfully!');

  } catch (error) {
    console.error('❌ Coverage analysis failed:', error);
  }
}

// Run coverage analysis
runCoverageAnalysis().catch(console.error);`,
      explanation: 'This example demonstrates comprehensive test coverage analysis including code instrumentation, complexity analysis, dependency tracking, and threshold validation.'
    }
  },

  // Visualization Examples
  visualization: {
    dashboardCreation: {
      title: 'Interactive Dashboard Creation',
      description: 'Create comprehensive dashboards with multiple chart types',
      code: `import { DataVisualizer } from '../framework/visualization/data-visualizer.js';
import { TestReporter } from '../framework/reporting/test-reporter.js';

const visualizer = new DataVisualizer({
  outputDir: './dashboards',
  formats: ['html', 'svg'],
  theme: 'default',
  interactive: true,
  animations: true,
  includeDataTables: true
});

async function createTestDashboard() {
  console.log('🎨 Creating test dashboard...');

  // Sample test data
  const testData = {
    executionTimes: [
      { test: 'CLI Init', duration: 2345, category: 'setup' },
      { test: 'Add Blog', duration: 1234, category: 'modules' },
      { test: 'Build Project', duration: 5678, category: 'build' },
      { test: 'Start Server', duration: 890, category: 'runtime' },
      { test: 'Run Tests', duration: 3456, category: 'validation' }
    ],
    successRates: [
      { date: '2024-01-01', passed: 45, failed: 5, skipped: 2 },
      { date: '2024-01-02', passed: 48, failed: 3, skipped: 1 },
      { date: '2024-01-03', passed: 47, failed: 4, skipped: 1 },
      { date: '2024-01-04', passed: 50, failed: 2, skipped: 0 },
      { date: '2024-01-05', passed: 49, failed: 3, skipped: 0 }
    ],
    coverageData: [
      { category: 'Statements', covered: 85, total: 100 },
      { category: 'Branches', covered: 78, total: 100 },
      { category: 'Functions', covered: 92, total: 100 },
      { category: 'Lines', covered: 87, total: 100 }
    ],
    moduleUsage: [
      { module: 'Blog', projects: 25, tests: 120 },
      { module: 'Case Studies', projects: 18, tests: 85 },
      { module: 'Projects', projects: 22, tests: 95 },
      { module: 'Testimonials', projects: 15, tests: 65 }
    ],
    performanceTrends: [
      { timestamp: '2024-01-01T10:00:00Z', duration: 2100, memory: 45 },
      { timestamp: '2024-01-01T11:00:00Z', duration: 2250, memory: 48 },
      { timestamp: '2024-01-01T12:00:00Z', duration: 2150, memory: 47 },
      { timestamp: '2024-01-01T13:00:00Z', duration: 2300, memory: 50 },
      { timestamp: '2024-01-01T14:00:00Z', duration: 2200, memory: 49 }
    ]
  };

  try {
    // 1. Create execution time bar chart
    console.log('📊 Creating execution time chart...');
    const barChart = await visualizer.createBarChart(testData.executionTimes, {
      title: 'Test Execution Times by Category',
      xAxis: { label: 'Test Category', field: 'category' },
      yAxis: { label: 'Duration (ms)', field: 'duration' },
      width: 800,
      height: 400,
      showGrid: true,
      showLegend: true,
      id: 'execution-times-bar'
    });

    // 2. Create success rate line chart
    console.log('📈 Creating success rate chart...');
    const lineChart = await visualizer.createLineChart(testData.successRates, {
      title: 'Test Success Rate Trends',
      xAxis: { label: 'Date', field: 'date' },
      yAxis: { label: 'Number of Tests', field: 'passed' },
      width: 800,
      height: 400,
      showGrid: true,
      showPoints: true,
      smoothLines: true,
      id: 'success-rate-line'
    });

    // 3. Create coverage pie chart
    console.log('🥧 Creating coverage chart...');
    const pieChart = await visualizer.createPieChart(testData.coverageData, {
      title: 'Test Coverage by Category',
      valueField: 'covered',
      labelField: 'category',
      width: 600,
      height: 400,
      showLegend: true,
      showPercentage: true,
      id: 'coverage-pie'
    });

    // 4. Create scatter plot for module usage
    console.log('🎯 Creating module usage scatter plot...');
    const scatterPlot = await visualizer.createScatterPlot(testData.moduleUsage, {
      title: 'Module Usage vs Test Coverage',
      xAxis: { label: 'Projects Using Module', field: 'projects' },
      yAxis: { label: 'Number of Tests', field: 'tests' },
      width: 800,
      height: 400,
      showGrid: true,
      showTrendline: true,
      pointSize: 8,
      id: 'module-usage-scatter'
    });

    // 5. Create performance timeline
    console.log('⏰ Creating performance timeline...');
    const timeline = await visualizer.createTimeline(testData.performanceTrends, {
      title: 'Performance Metrics Over Time',
      timeField: 'timestamp',
      valueField: 'duration',
      width: 1000,
      height: 400,
      showGrid: true,
      showMarkers: true,
      id: 'performance-timeline'
    });

    // 6. Create comprehensive dashboard
    console.log('🖥️  Creating comprehensive dashboard...');
    const dashboard = await visualizer.createDashboard({
      id: 'test-execution-dashboard',
      title: 'WebKit CLI Testing Dashboard',
      layout: 'grid',
      width: 1200,
      height: 1000,
      charts: [
        {
          title: 'Execution Times',
          id: 'execution-times-bar',
          width: 800,
          height: 400
        },
        {
          title: 'Success Trends',
          id: 'success-rate-line',
          width: 800,
          height: 400
        },
        {
          title: 'Coverage Overview',
          id: 'coverage-pie',
          width: 600,
          height: 400
        },
        {
          title: 'Module Usage Analysis',
          id: 'module-usage-scatter',
          width: 800,
          height: 400
        },
        {
          title: 'Performance Timeline',
          id: 'performance-timeline',
          width: 1000,
          height: 400
        }
      ]
    });

    console.log('\\n✅ Dashboard created successfully!');
    console.log('📁 Generated files:');
    console.log(\`  - Dashboard: \${dashboard}\`);
    console.log(\`  - Bar Chart: \${barChart.html}\`);
    console.log(\`  - Line Chart: \${lineChart.html}\`);
    console.log(\`  - Pie Chart: \${pieChart.html}\`);
    console.log(\`  - Scatter Plot: \${scatterPlot.html}\`);
    console.log(\`  - Timeline: \${timeline.html}\`);

    // 7. Export data for further analysis
    console.log('\\n💾 Exporting data...');
    const jsonData = visualizer.exportData('json');
    const csvData = visualizer.exportData('csv');

    console.log('📊 Data exported successfully!');
    console.log(\`  - JSON data: \${jsonData.length} characters\`);
    console.log(\`  - CSV data: \${csvData.split('\\n').length} lines\`);

  } catch (error) {
    console.error('❌ Dashboard creation failed:', error);
  }
}

// Create dashboard
createTestDashboard().catch(console.error);`,
      explanation: 'This example demonstrates how to create comprehensive dashboards with multiple chart types, including bar charts, line charts, pie charts, scatter plots, and timelines.'
    }
  },

  // AI-Powered Insights Examples
  insights: {
    intelligentAnalysis: {
      title: 'AI-Powered Test Analysis',
      description: 'Leverage machine learning for intelligent test insights',
      code: `import { TestInsights } from '../framework/insights/test-insights.js';
import { TestEngine } from '../framework/core/test-engine.js';

const insights = new TestInsights({
  outputDir: './insights-reports',
  minConfidence: 0.7,
  maxRecommendations: 15,
  enableML: true,
  enableHistorical: true,
  enablePredictive: true,
  enableBenchmarking: true
});

const engine = new TestEngine();

async function runIntelligentAnalysis() {
  console.log('🤖 Starting intelligent test analysis...');

  // Sample test data (in real scenario, this would come from actual test executions)
  const testData = [
    {
      id: 'test_001',
      name: 'CLI Init Command',
      status: 'passed',
      duration: 2345,
      category: 'setup',
      timestamp: new Date().toISOString(),
      coverage: 85,
      memory: 45,
      error: null
    },
    {
      id: 'test_002',
      name: 'Add Blog Module',
      status: 'passed',
      duration: 1234,
      category: 'modules',
      timestamp: new Date().toISOString(),
      coverage: 78,
      memory: 52,
      error: null
    },
    {
      id: 'test_003',
      name: 'Build Project',
      status: 'failed',
      duration: 5678,
      category: 'build',
      timestamp: new Date().toISOString(),
      coverage: 92,
      memory: 78,
      error: {
        type: 'TimeoutError',
        message: 'Build process timed out after 5000ms'
      }
    },
    {
      id: 'test_004',
      name: 'Start Development Server',
      status: 'passed',
      duration: 890,
      category: 'runtime',
      timestamp: new Date().toISOString(),
      coverage: 67,
      memory: 34,
      error: null
    },
    {
      id: 'test_005',
      name: 'Run Test Suite',
      status: 'failed',
      duration: 3456,
      category: 'validation',
      timestamp: new Date().toISOString(),
      coverage: 89,
      memory: 65,
      error: {
        type: 'AssertionError',
        message: 'Expected status code 200, got 500'
      }
    }
  ];

  // Additional metrics for analysis
  const metrics = {
    performance: {
      averageDuration: 2720.6,
      maxDuration: 5678,
      minDuration: 890,
      totalTests: 5,
      passedTests: 3,
      failedTests: 2,
      successRate: 60
    },
    coverage: {
      averageCoverage: 82.2,
      minCoverage: 67,
      maxCoverage: 92
    },
    memory: {
      averageUsage: 54.8,
      peakUsage: 78,
      minUsage: 34
    }
  };

  try {
    // Perform comprehensive analysis
    console.log('🔍 Analyzing test patterns and trends...');
    const analysis = await insights.analyze(testData, metrics);

    // Display pattern analysis
    console.log('\\n📊 Pattern Analysis:');
    if (analysis.patterns.success_patterns.length > 0) {
      console.log('✅ Success Patterns:');
      analysis.patterns.success_patterns.forEach(pattern => {
        console.log(\`  - \${pattern.description} (confidence: \${(pattern.confidence * 100).toFixed(1)}%)\`);
      });
    }

    if (analysis.patterns.failure_patterns.length > 0) {
      console.log('❌ Failure Patterns:');
      analysis.patterns.failure_patterns.forEach(pattern => {
        console.log(\`  - \${pattern.description} (confidence: \${(pattern.confidence * 100).toFixed(1)}%)\`);
      });
    }

    if (analysis.patterns.performance_patterns.length > 0) {
      console.log('⚡ Performance Patterns:');
      analysis.patterns.performance_patterns.forEach(pattern => {
        console.log(\`  - \${pattern.description} (confidence: \${(pattern.confidence * 100).toFixed(1)}%)\`);
      });
    }

    // Display anomaly detection
    console.log('\\n🚨 Anomaly Detection:');
    if (analysis.anomalies.length > 0) {
      analysis.anomalies.forEach(anomaly => {
        const emoji = anomaly.severity === 'critical' ? '🔴' :
                     anomaly.severity === 'high' ? '🟠' :
                     anomaly.severity === 'medium' ? '🟡' : '🟢';
        console.log(\`  \${emoji} \${anomaly.type} (\${anomaly.severity}): \${anomaly.description}\`);
        console.log(\`     Confidence: \${(anomaly.confidence * 100).toFixed(1)}%\`);
      });
    } else {
      console.log('  ✅ No significant anomalies detected');
    }

    // Display trend analysis
    console.log('\\n📈 Trend Analysis:');
    console.log(\`Performance: \${analysis.trends.performance.duration > 0 ? '📈 Increasing' : analysis.trends.performance.duration < 0 ? '📉 Decreasing' : '➡️ Stable'}\`);
    console.log(\`Quality: \${analysis.trends.quality.successRate > 0 ? '📈 Improving' : analysis.trends.quality.successRate < 0 ? '📉 Declining' : '➡️ Stable'}\`);
    console.log(\`Reliability: \${analysis.trends.reliability.flakiness > 0 ? '⚠️  Concerning' : '✅ Stable'}\`);

    // Display correlation analysis
    console.log('\\n🔗 Correlation Analysis:');
    Object.entries(analysis.correlations).forEach(([pair, correlation]) => {
      const strength = Math.abs(correlation) > 0.7 ? 'Strong' :
                     Math.abs(correlation) > 0.3 ? 'Moderate' : 'Weak';
      const direction = correlation > 0 ? 'Positive' : 'Negative';
      console.log(\`  \${pair}: \${strength} \${direction} (\${correlation.toFixed(3)})\`);
    });

    // Display predictive insights
    console.log('\\n🔮 Predictive Insights:');
    console.log(\`Failure Risk: \${analysis.predictions.failure_risk.riskLevel.toUpperCase()} (\${(analysis.predictions.failure_risk.probability * 100).toFixed(1)}% probability)\`);
    console.log(\`Performance Trend: \${analysis.predictions.performance_trend.trend}\`);
    console.log(\`Quality Risk: \${analysis.predictions.quality_degradation.risk.toUpperCase()}\`);

    // Display actionable recommendations
    console.log('\\n💡 Actionable Recommendations:');
    if (analysis.recommendations.length > 0) {
      analysis.recommendations.forEach((rec, index) => {
        const priorityEmoji = rec.priority === 'critical' ? '🔴' :
                             rec.priority === 'high' ? '🟠' :
                             rec.priority === 'medium' ? '🟡' : '🟢';
        console.log(\`  \${index + 1}. \${priorityEmoji} \${rec.title}\`);
        console.log(\`     \${rec.description}\`);
        if (rec.metadata) {
          Object.entries(rec.metadata).forEach(([key, value]) => {
            console.log(\`     \${key}: \${value}\`);
          });
        }
      });
    } else {
      console.log('  ✅ No specific recommendations at this time');
    }

    // Generate comprehensive insights report
    console.log('\\n📄 Generating insights report...');
    const report = insights.generateInsightsReport(analysis);

    console.log('\\n📋 Executive Summary:');
    console.log(\`Overall Health: \${report.executiveSummary.overallHealth.status.toUpperCase()} (\${(report.executiveSummary.overallHealth.score * 100).toFixed(1)}%)\`);

    if (report.executiveSummary.keyFindings.length > 0) {
      console.log('\\nKey Findings:');
      report.executiveSummary.keyFindings.forEach((finding, index) => {
        console.log(\`  \${index + 1}. \${finding}\`);
      });
    }

    if (report.executiveSummary.risks.length > 0) {
      console.log('\\nRisk Assessment:');
      report.executiveSummary.risks.forEach(risk => {
        console.log(\`  \${risk.type} (\${risk.level}): \${risk.description}\`);
      });
    }

    console.log('\\n🎯 Next Steps:');
    report.nextSteps.forEach(step => {
      console.log(\`  \${step.phase.toUpperCase()} (\${step.timeline}):`);
      step.actions.forEach(action => {
        console.log(\`    - \${action}\`);
      });
    });

    console.log('\\n✅ Intelligent analysis completed successfully!');
    console.log(\`📁 Report saved to: \${report.metadata.generatedAt}\`);

  } catch (error) {
    console.error('❌ Intelligent analysis failed:', error);
  }
}

// Run intelligent analysis
runIntelligentAnalysis().catch(console.error);`,
      explanation: 'This example demonstrates AI-powered test analysis with pattern detection, anomaly identification, trend analysis, and predictive insights using machine learning algorithms.'
    }
  },

  // Integration Examples
  integration: {
    fullPipeline: {
      title: 'Complete Testing Pipeline',
      description: 'End-to-end testing pipeline with all framework components',
      code: `import { TestEngine } from '../framework/core/test-engine.js';
import { TestWorkflowEngine } from '../framework/workflow/test-workflow-engine.js';
import { TestReporter } from '../framework/reporting/test-reporter.js';
import { PerformanceAnalyzer } from '../framework/analysis/performance-analyzer.js';
import { CoverageAnalyzer } from '../framework/analysis/coverage-analyzer.js';
import { DataVisualizer } from '../framework/visualization/data-visualizer.js';
import { TestInsights } from '../framework/insights/test-insights.js';

async function completeTestingPipeline() {
  console.log('🚀 Starting complete testing pipeline...');

  // Initialize all components
  const testEngine = new TestEngine({ parallel: 4, verbose: true });
  const workflowEngine = new TestWorkflowEngine({ continueOnError: false });
  const reporter = new TestReporter({
    outputDir: './pipeline-reports',
    format: ['json', 'html', 'md'],
    includeMetrics: true,
    includeRecommendations: true
  });
  const performanceAnalyzer = new PerformanceAnalyzer({
    thresholds: { critical: 10000, warning: 5000, optimal: 1000 },
    trackMemory: true,
    enableProfiling: true
  });
  const coverageAnalyzer = new CoverageAnalyzer({
    thresholds: { statement: 80, branch: 75, function: 85, line: 80 },
    trackComplexity: true
  });
  const visualizer = new DataVisualizer({
    outputDir: './pipeline-visualizations',
    formats: ['html'],
    interactive: true
  });
  const insights = new TestInsights({
    enableML: true,
    enablePredictive: true,
    minConfidence: 0.7
  });

  try {
    // Phase 1: Unit Tests
    console.log('\\n🧪 Phase 1: Running Unit Tests...');
    const unitTestResults = await runTestPhase('unit', testEngine, reporter);

    // Phase 2: Integration Tests
    console.log('\\n🔗 Phase 2: Running Integration Tests...');
    const integrationTestResults = await runTestPhase('integration', testEngine, reporter);

    // Phase 3: Workflow Tests
    console.log('\\n⚙️  Phase 3: Running Workflow Tests...');
    const workflowResults = await runWorkflowTests(workflowEngine, reporter);

    // Phase 4: Performance Analysis
    console.log('\\n⚡ Phase 4: Performance Analysis...');
    const performanceResults = await runPerformanceAnalysis(testEngine, performanceAnalyzer, reporter);

    // Phase 5: Coverage Analysis
    console.log('\\n📊 Phase 5: Coverage Analysis...');
    const coverageResults = await runCoverageAnalysis(coverageAnalyzer, reporter);

    // Phase 6: Data Visualization
    console.log('\\n📈 Phase 6: Creating Visualizations...');
    const visualizationResults = await createVisualizations(visualizer, {
      unit: unitTestResults,
      integration: integrationTestResults,
      workflows: workflowResults,
      performance: performanceResults,
      coverage: coverageResults
    });

    // Phase 7: Intelligent Analysis
    console.log('\\n🤖 Phase 7: Intelligent Analysis...');
    const allTestData = [
      ...unitTestResults,
      ...integrationTestResults,
      ...workflowResults,
      ...performanceResults
    ];
    const insightsResults = await runIntelligentAnalysis(insights, allTestData, reporter);

    // Generate comprehensive report
    console.log('\\n📋 Phase 8: Generating Comprehensive Report...');
    const finalReport = await generateComprehensiveReport({
      unit: unitTestResults,
      integration: integrationTestResults,
      workflows: workflowResults,
      performance: performanceResults,
      coverage: coverageResults,
      visualizations: visualizationResults,
      insights: insightsResults
    }, reporter);

    console.log('\\n🎉 Testing pipeline completed successfully!');
    console.log('\\n📊 Summary:');
    console.log(\`  Unit Tests: \${unitTestResults.filter(r => r.status === 'passed').length}/\${unitTestResults.length}\`);
    console.log(\`  Integration Tests: \${integrationTestResults.filter(r => r.status === 'passed').length}/\${integrationTestResults.length}\`);
    console.log(\`  Workflows: \${workflowResults.filter(r => r.status === 'completed').length}/\${workflowResults.length}\`);
    console.log(\`  Performance Tests: \${performanceResults.filter(r => r.status === 'passed').length}/\${performanceResults.length}\`);
    console.log(\`  Overall Coverage: \${coverageResults.summary.statements.percentage.toFixed(1)}%\`);
    console.log(\`  Actionable Insights: \${insightsResults.recommendations.length}\`);

    return finalReport;

  } catch (error) {
    console.error('❌ Testing pipeline failed:', error);
    throw error;
  }
}

// Helper functions for the pipeline
async function runTestPhase(phase, engine, reporter) {
  const testDefinitions = getTestDefinitionsForPhase(phase);
  const results = await engine.runTests(testDefinitions);

  results.forEach(result => {
    reporter.addTestResult({
      ...result,
      category: phase,
      timestamp: new Date().toISOString()
    });
  });

  console.log(\`✅ \${phase} tests: \${results.filter(r => r.status === 'passed').length}/\${results.length} passed\`);
  return results;
}

async function runWorkflowTests(workflowEngine, reporter) {
  const workflows = getWorkflowDefinitions();
  const results = [];

  for (const workflow of workflows) {
    const result = await workflowEngine.executeWorkflow(workflow);
    results.push({
      name: workflow.name,
      status: result.status === 'completed' ? 'passed' : 'failed',
      duration: result.duration,
      category: 'workflow',
      timestamp: new Date().toISOString()
    });
  }

  console.log(\`✅ Workflows: \${results.filter(r => r.status === 'passed').length}/\${results.length} passed\`);
  return results;
}

async function runPerformanceAnalysis(engine, analyzer, reporter) {
  const performanceTests = getPerformanceTestDefinitions();
  const results = [];

  for (const test of performanceTests) {
    const profile = analyzer.startProfiling(test.name);

    try {
      const result = await engine.runTest(test);
      const analysis = analyzer.endProfiling(test.name, { result });

      results.push({
        name: test.name,
        status: 'passed',
        duration: result.duration,
        category: 'performance',
        performance: analysis.performance,
        timestamp: new Date().toISOString()
      });

      reporter.addTestResult({
        name: test.name,
        status: result.status,
        duration: result.duration,
        category: 'performance',
        performance: analysis.performance
      });

    } catch (error) {
      analyzer.endProfiling(test.name, { error: error.message });
      results.push({
        name: test.name,
        status: 'failed',
        duration: 0,
        category: 'performance',
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  console.log(\`✅ Performance tests: \${results.filter(r => r.status === 'passed').length}/\${results.length} passed\`);
  return results;
}

async function runCoverageAnalysis(analyzer, reporter) {
  await analyzer.instrumentFiles();
  await analyzer.collectCoverageData();
  const analysis = await analyzer.analyze();

  reporter.addTestResult({
    name: 'Coverage Analysis',
    status: analysis.thresholds.statement.passed ? 'passed' : 'failed',
    duration: 0,
    category: 'coverage',
    coverage: analysis.summary,
    timestamp: new Date().toISOString()
  });

  console.log(\`✅ Coverage: \${analysis.summary.statements.percentage.toFixed(1)}%\`);
  return analysis;
}

async function createVisualizations(visualizer, data) {
  const visualizations = [];

  // Create success rate chart
  const successRateData = [
    { category: 'Unit', passed: data.unit.filter(r => r.status === 'passed').length, total: data.unit.length },
    { category: 'Integration', passed: data.integration.filter(r => r.status === 'passed').length, total: data.integration.length },
    { category: 'Workflows', passed: data.workflows.filter(r => r.status === 'passed').length, total: data.workflows.length },
    { category: 'Performance', passed: data.performance.filter(r => r.status === 'passed').length, total: data.performance.length }
  ];

  const successChart = await visualizer.createBarChart(successRateData, {
    title: 'Test Success Rates by Category',
    xAxis: { label: 'Category', field: 'category' },
    yAxis: { label: 'Success Rate (%)', field: 'passed' },
    id: 'success-rates'
  });

  visualizations.push(successChart);

  // Create performance trends chart
  const performanceData = data.performance.map(test => ({
    timestamp: test.timestamp,
    duration: test.duration
  }));

  const perfChart = await visualizer.createLineChart(performanceData, {
    title: 'Performance Test Execution Times',
    timeField: 'timestamp',
    valueField: 'duration',
    id: 'performance-trends'
  });

  visualizations.push(perfChart);

  console.log(\`✅ Created \${visualizations.length} visualizations\`);
  return visualizations;
}

async function runIntelligentAnalysis(insights, testData, reporter) {
  const analysis = await insights.analyze(testData);

  reporter.addTestResult({
    name: 'Intelligent Analysis',
    status: 'completed',
    duration: 0,
    category: 'insights',
    insights: analysis,
    timestamp: new Date().toISOString()
  });

  console.log(\`✅ Generated \${analysis.recommendations.length} insights\`);
  return analysis;
}

async function generateComprehensiveReport(data, reporter) {
  const reports = reporter.generateReports();

  console.log(\`✅ Generated comprehensive report with \${Object.keys(reports).length} formats\`);
  return {
    generatedAt: new Date().toISOString(),
    summary: reporter.getSummary(),
    reports: reports,
    data: data
  };
}

// Placeholder functions for test definitions
function getTestDefinitionsForPhase(phase) {
  // Return appropriate test definitions based on phase
  return [];
}

function getWorkflowDefinitions() {
  // Return workflow definitions
  return [];
}

function getPerformanceTestDefinitions() {
  // Return performance test definitions
  return [];
}

// Run the complete pipeline
completeTestingPipeline().catch(console.error);`,
      explanation: 'This example demonstrates a complete testing pipeline that integrates all framework components - from unit tests through intelligent analysis - providing comprehensive validation and insights.'
    }
  }
};

export default UsageExamples;