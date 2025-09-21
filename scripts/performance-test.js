#!/usr/bin/env node

/**
 * Performance testing script for CLI commands
 * This script measures execution time and resource usage for various CLI operations
 */

import { spawn } from 'child_process';
import { performance } from 'perf_hooks';

// Performance test configuration
const PERFORMANCE_THRESHOLDS = {
  FAST: 500,      // ms
  GOOD: 1000,     // ms
  SLOW: 2000      // ms
};

// Colors for output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logInfo(message) {
  log(`[INFO] ${message}`, 'blue');
}

function logSuccess(message) {
  log(`[SUCCESS] ${message}`, 'green');
}

function logWarning(message) {
  log(`[WARNING] ${message}`, 'yellow');
}

function logError(message) {
  log(`[ERROR] ${message}`, 'red');
}

// Function to execute command and measure performance
async function executeCommand(command, args = [], cwd = process.cwd()) {
  return new Promise((resolve) => {
    const startTime = performance.now();
    const memoryStart = process.memoryUsage();

    const child = spawn(command, args, {
      stdio: 'pipe',
      cwd: cwd,
      timeout: 10000 // 10 second timeout
    });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('close', (code) => {
      const endTime = performance.now();
      const memoryEnd = process.memoryUsage();

      const duration = endTime - startTime;
      const memoryDiff = {
        rss: memoryEnd.rss - memoryStart.rss,
        heapUsed: memoryEnd.heapUsed - memoryStart.heapUsed,
        heapTotal: memoryEnd.heapTotal - memoryStart.heapTotal
      };

      resolve({
        command: command + ' ' + args.join(' '),
        duration,
        exitCode: code,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
        memoryDiff
      });
    });

    child.on('error', (error) => {
      resolve({
        command: command + ' ' + args.join(' '),
        duration: 0,
        exitCode: -1,
        stdout: '',
        stderr: error.message,
        memoryDiff: { rss: 0, heapUsed: 0, heapTotal: 0 }
      });
    });
  });
}

// Function to assess performance
function assessPerformance(duration, memoryDiff) {
  let performance = 'EXCELLENT';
  let issues = [];

  if (duration > PERFORMANCE_THRESHOLDS.SLOW) {
    performance = 'SLOW';
    issues.push(`Execution time (${duration.toFixed(2)}ms) exceeds threshold`);
  } else if (duration > PERFORMANCE_THRESHOLDS.GOOD) {
    performance = 'GOOD';
    issues.push(`Execution time (${duration.toFixed(2)}ms) could be optimized`);
  }

  if (memoryDiff.heapUsed > 50 * 1024 * 1024) { // 50MB
    performance = performance === 'EXCELLENT' ? 'GOOD' : 'SLOW';
    issues.push(`Memory usage (${(memoryDiff.heapUsed / 1024 / 1024).toFixed(2)}MB) is high`);
  }

  return { performance, issues };
}

// Performance test cases
const performanceTests = [
  {
    name: 'Help Command',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', '--help'],
    description: 'Tests basic CLI help functionality'
  },
  {
    name: 'Version Command',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', '--version'],
    description: 'Tests version information retrieval'
  },
  {
    name: 'Config Show',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'config', 'show'],
    description: 'Tests configuration display'
  },
  {
    name: 'Health Check',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'health', 'check'],
    description: 'Tests health checking functionality'
  },
  {
    name: 'List Templates',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'list', 'templates'],
    description: 'Tests template listing'
  },
  {
    name: 'List Themes',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'list', 'themes'],
    description: 'Tests theme listing'
  },
  {
    name: 'List Components',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'list', 'components'],
    description: 'Tests component listing'
  },
  {
    name: 'Bootstrap Command',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'bootstrap', '--help'],
    description: 'Tests bootstrap command help'
  },
  {
    name: 'Component List',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'component', 'list'],
    description: 'Tests component listing functionality'
  },
  {
    name: 'Page List',
    command: 'npx',
    args: ['tsx', 'src/cli/index.ts', 'page', 'list'],
    description: 'Tests page listing functionality'
  }
];

// Main performance testing function
async function runPerformanceTests() {
  logInfo('Starting CLI performance tests...');

  const results = [];

  for (const test of performanceTests) {
    logInfo(`Running: ${test.name}`);

    const result = await executeCommand(test.command, test.args);
    const assessment = assessPerformance(result.duration, result.memoryDiff);

    results.push({
      ...test,
      ...result,
      assessment
    });

    // Display immediate results
    console.log(`  Duration: ${result.duration.toFixed(2)}ms`);
    console.log(`  Memory: ${(result.memoryDiff.heapUsed / 1024 / 1024).toFixed(2)}MB`);
    console.log(`  Status: ${assessment.performance}`);
    console.log('');
  }

  // Generate summary report
  generatePerformanceReport(results);
}

// Function to generate performance report
function generatePerformanceReport(results) {
  logInfo('Generating performance report...');

  const summary = {
    totalTests: results.length,
    passed: 0,
    warnings: 0,
    failed: 0,
    averageDuration: 0,
    maxDuration: 0,
    minDuration: Infinity,
    totalMemory: 0
  };

  results.forEach(result => {
    if (result.assessment.performance === 'EXCELLENT') {
      summary.passed++;
    } else if (result.assessment.performance === 'GOOD') {
      summary.warnings++;
    } else {
      summary.failed++;
    }

    summary.averageDuration += result.duration;
    summary.maxDuration = Math.max(summary.maxDuration, result.duration);
    summary.minDuration = Math.min(summary.minDuration, result.duration);
    summary.totalMemory += result.memoryDiff.heapUsed;
  });

  summary.averageDuration /= results.length;

  console.log('='.repeat(80));
  console.log('PERFORMANCE TEST SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${summary.totalTests}`);
  console.log(`Passed: ${summary.passed} (${colors.green}✓${colors.reset})`);
  console.log(`Warnings: ${summary.warnings} (${colors.yellow}⚠${colors.reset})`);
  console.log(`Failed: ${summary.failed} (${colors.red}✗${colors.reset})`);
  console.log('');
  console.log(`Average Duration: ${summary.averageDuration.toFixed(2)}ms`);
  console.log(`Max Duration: ${summary.maxDuration.toFixed(2)}ms`);
  console.log(`Min Duration: ${summary.minDuration.toFixed(2)}ms`);
  console.log(`Total Memory Usage: ${(summary.totalMemory / 1024 / 1024).toFixed(2)}MB`);
  console.log('');

  // Show failed tests
  if (summary.failed > 0) {
    console.log(`${colors.red}FAILED TESTS:${colors.reset}`);
    results.filter(r => r.assessment.performance === 'SLOW').forEach(result => {
      console.log(`  ${result.name}: ${result.duration.toFixed(2)}ms`);
      result.assessment.issues.forEach(issue => {
        console.log(`    - ${issue}`);
      });
    });
    console.log('');
  }

  // Show warnings
  if (summary.warnings > 0) {
    console.log(`${colors.yellow}TESTS WITH WARNINGS:${colors.reset}`);
    results.filter(r => r.assessment.performance === 'GOOD').forEach(result => {
      console.log(`  ${result.name}: ${result.duration.toFixed(2)}ms`);
      result.assessment.issues.forEach(issue => {
        console.log(`    - ${issue}`);
      });
    });
    console.log('');
  }

  // Overall assessment
  let overallStatus = 'EXCELLENT';
  if (summary.failed > 0) {
    overallStatus = 'NEEDS OPTIMIZATION';
  } else if (summary.warnings > summary.passed) {
    overallStatus = 'GOOD';
  }

  console.log(`${colors.cyan}OVERALL STATUS: ${overallStatus}${colors.reset}`);

  // Recommendations
  console.log('\nRECOMMENDATIONS:');
  if (summary.failed > 0) {
    console.log('  - Focus on optimizing slow commands');
    console.log('  - Consider implementing caching for frequently accessed data');
    console.log('  - Reduce memory usage in CLI operations');
  }
  if (summary.warnings > 0) {
    console.log('  - Monitor command performance as the CLI grows');
    console.log('  - Consider lazy loading for non-critical features');
  }
  if (summary.averageDuration > PERFORMANCE_THRESHOLDS.GOOD) {
    console.log('  - Overall performance could be improved');
  }

  console.log('='.repeat(80));

  return summary;
}

// Run the performance tests
runPerformanceTests().catch(error => {
  logError(`Performance testing failed: ${error.message}`);
  process.exit(1);
});