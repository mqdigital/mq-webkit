#!/usr/bin/env node

/**
 * Main executable script for WebKit CLI validation.
 * Provides command-line interface for running validation tests.
 */

import { ValidationOrchestrator } from './orchestrator';
import { CommandExecutor } from './services/command-executor';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

interface CommandLineOptions {
  test?: 'init' | 'bootstrap' | 'template' | 'module' | 'build' | 'pages' | 'all';
  projectName?: string;
  quickTest?: boolean;
  outputFormat?: 'json' | 'console' | 'both';
  saveReport?: boolean;
  help?: boolean;
  version?: boolean;
}

function printHelp() {
  console.log(`
WebKit CLI Validation Tool

USAGE:
  run-validation.ts [OPTIONS]

OPTIONS:
  -t, --test TEST        Specify which test to run:
                           init - Test init command
                           bootstrap - Test bootstrap command
                           template - Test template listing
                           module - Test module installation
                           build - Test build process
                           pages - Test page creation
                           all - Run all tests (default)
  -p, --project NAME      Use specific project name
  -q, --quick            Run quick validation test
  -f, --format FORMAT    Output format: json, console, or both (default: console)
  -s, --save            Save report to file
  -h, --help            Show this help message
  -v, --version         Show version information

EXAMPLES:
  # Run complete validation
  run-validation.ts

  # Run specific test
  run-validation.ts --test init

  # Run quick validation
  run-validation.ts --quick

  # Save results to file
  run-validation.ts --save --format both

  # Use custom project name
  run-validation.ts --project my-test-project

EXIT CODES:
  0 - All validations passed
  1 - One or more validations failed
  2 - Command line error
`);
}

function printVersion() {
  console.log('WebKit CLI Validation Tool v1.0.0');
}

function parseCommandLineArgs(): CommandLineOptions {
  const args = process.argv.slice(2);
  const options: CommandLineOptions = {};

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case '-t':
      case '--test':
        const testValue = args[++i];
        if (['init', 'bootstrap', 'template', 'module', 'build', 'pages', 'all'].includes(testValue)) {
          options.test = testValue as any;
        } else {
          console.error(`Error: Invalid test '${testValue}'`);
          process.exit(2);
        }
        break;

      case '-p':
      case '--project':
        options.projectName = args[++i];
        break;

      case '-q':
      case '--quick':
        options.quickTest = true;
        break;

      case '-f':
      case '--format':
        const formatValue = args[++i];
        if (['json', 'console', 'both'].includes(formatValue)) {
          options.outputFormat = formatValue as any;
        } else {
          console.error(`Error: Invalid format '${formatValue}'`);
          process.exit(2);
        }
        break;

      case '-s':
      case '--save':
        options.saveReport = true;
        break;

      case '-h':
      case '--help':
        options.help = true;
        break;

      case '-v':
      case '--version':
        options.version = true;
        break;

      default:
        console.error(`Error: Unknown option '${arg}'`);
        printHelp();
        process.exit(2);
    }
  }

  return options;
}

function ensureTestDirectory(testDir: string = 'test-websites'): void {
  if (!existsSync(testDir)) {
    mkdirSync(testDir, { recursive: true });
    console.log(`📁 Created test directory: ${testDir}`);
  }
}

async function saveReportToFile(
  report: string,
  validationResult: any,
  validationId: string
): Promise<void> {
  const reportsDir = join('test-websites', 'reports');

  if (!existsSync(reportsDir)) {
    mkdirSync(reportsDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportFile = join(reportsDir, `validation-${validationId}-${timestamp}.txt`);
  const jsonFile = join(reportsDir, `validation-${validationId}-${timestamp}.json`);

  try {
    // Save text report
    writeFileSync(reportFile, report);
    console.log(`📄 Report saved to: ${reportFile}`);

    // Save JSON results
    writeFileSync(jsonFile, JSON.stringify(validationResult, null, 2));
    console.log(`📊 JSON data saved to: ${jsonFile}`);
  } catch (error) {
    console.error('⚠️ Failed to save report files:', error);
  }
}

async function main() {
  try {
    // Parse command line arguments
    const options = parseCommandLineArgs();

    // Handle help and version
    if (options.help) {
      printHelp();
      process.exit(0);
    }

    if (options.version) {
      printVersion();
      process.exit(0);
    }

    // Ensure test directory exists
    ensureTestDirectory();

    // Create orchestrator
    const orchestrator = new ValidationOrchestrator();

    console.log('🔍 WebKit CLI Validation Tool');
    console.log('='.repeat(50));

    // Run validation based on options
    let result;
    const testType = options.test || 'all';

    if (testType === 'all') {
      result = await orchestrator.runCompleteValidation({
        projectName: options.projectName,
        quickTest: options.quickTest,
        outputFormat: options.outputFormat || 'console'
      });
    } else {
      result = await orchestrator.runSpecificValidation(testType, {
        projectName: options.projectName,
        outputFormat: options.outputFormat || 'console'
      });
    }

    // Save report if requested
    if (options.saveReport) {
      await saveReportToFile(
        result.report || result.result.generateReport(),
        result.result.toJSON(),
        orchestrator.getValidationId()
      );
    }

    // Exit with appropriate code
    const exitCode = result.result.overallSuccess ? 0 : 1;
    process.exit(exitCode);

  } catch (error) {
    console.error('❌ Validation tool failed:', error);
    process.exit(1);
  }
}

// Run the main function
main().catch(console.error);

// Export for testing
export { main, parseCommandLineArgs, printHelp, printVersion, ensureTestDirectory, saveReportToFile };