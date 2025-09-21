# WebKit CLI Validation Framework and Procedures

**Created**: 2025-09-20
**Purpose**: Establish ongoing validation procedures for CLI documentation accuracy
**Status**: Ready for implementation

## Overview

This framework provides systematic procedures for validating that all CLI commands documented in `docs/webkit-test.md` work as expected. It establishes processes for ongoing validation, issue tracking, and documentation maintenance.

## Validation Framework Components

### 1. Command Inventory System

#### Automated Command Extraction
```typescript
// scripts/extract-commands.ts
import { readFileSync, writeFileSync } from 'fs';
import { glob } from 'glob';

interface Command {
  name: string;
  syntax: string;
  description: string;
  category: string;
  examples: string[];
  options: string[];
  sourceFile: string;
  lineNumber: number;
}

export async function extractCommands(): Promise<Command[]> {
  const commands: Command[] = [];

  // Extract from documentation
  const docContent = readFileSync('docs/webkit-test.md', 'utf8');
  const docCommands = parseDocumentationCommands(docContent);

  // Extract from CLI help
  const cliHelp = await exec('npx tsx src/cli/index.ts --help');
  const cliCommands = parseCLIHelp(cliHelp);

  // Merge and deduplicate
  return mergeCommandSources(docCommands, cliCommands);
}
```

#### Command Testing Matrix
```typescript
// validation/command-matrix.ts
export interface CommandTest {
  command: string;
  description: string;
  category: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  dependencies: string[];
  expectedExitCode: number;
  validationChecks: ValidationCheck[];
  testScenarios: TestScenario[];
}

interface ValidationCheck {
  type: 'file-exists' | 'directory-exists' | 'contains-text' | 'exit-code';
  target: string;
  expected: any;
}
```

### 2. Test Environment Management

#### Environment Setup Script
```bash
#!/bin/bash
# scripts/setup-validation-env.sh

set -e

VALIDATION_DIR="/tmp/webkit-validation"
WEBKIT_SRC="$(pwd)"

echo "🔧 Setting up validation environment..."

# Clean previous environment
rm -rf "$VALIDATION_DIR"
mkdir -p "$VALIDATION_DIR"/{projects,results,logs}

# Copy test data
cp -r validation/test-data/* "$VALIDATION_DIR/"

# Set up aliases
echo "export WEBKIT_SRC=\"$WEBKIT_SRC\"" > "$VALIDATION_DIR/env.sh"
echo "alias webkit=\"npx tsx $WEBKIT_SRC/src/cli/index.ts\"" >> "$VALIDATION_DIR/env.sh"

echo "✅ Validation environment ready"
echo "📍 Directory: $VALIDATION_DIR"
```

#### Isolated Test Containers
```dockerfile
# validation/Dockerfile
FROM node:18-alpine

RUN apk add --no-cache bash git

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Create validation user
RUN adduser -D validator
USER validator

# Set up validation environment
RUN mkdir -p /tmp/validation && \
    echo 'alias webkit="npx tsx /app/src/cli/index.ts"' >> /home/validator/.bashrc

CMD ["/bin/bash"]
```

### 3. Automated Test Execution

#### Test Runner Script
```typescript
// validation/test-runner.ts
import { execSync } from 'child_process';
import { writeFileSync } from 'fs';

interface TestResult {
  command: string;
  exitCode: number;
  output: string;
  error?: string;
  duration: number;
  success: boolean;
  validation: ValidationStatus;
}

export class CommandValidator {
  async testCommand(command: string, expectedExitCode = 0): Promise<TestResult> {
    const startTime = Date.now();

    try {
      const output = execSync(command, {
        timeout: 30000,
        encoding: 'utf8',
        cwd: '/tmp/validation/projects'
      });

      const duration = Date.now() - startTime;
      const exitCode = 0; // execSync throws on non-zero exit

      return {
        command,
        exitCode,
        output,
        duration,
        success: exitCode === expectedExitCode,
        validation: await this.validateCommandResults(command, output)
      };
    } catch (error: any) {
      const duration = Date.now() - startTime;

      return {
        command,
        exitCode: error.status || 1,
        output: error.stdout || '',
        error: error.message,
        duration,
        success: false,
        validation: { status: 'failed', issues: [error.message] }
      };
    }
  }

  private async validateCommandResults(command: string, output: string): Promise<ValidationStatus> {
    // Implement validation logic based on command type
    return { status: 'pending', issues: [] };
  }
}
```

#### Continuous Integration Pipeline
```yaml
# .github/workflows/validation.yml
name: CLI Command Validation

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM UTC

jobs:
  validation:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        node-version: [18.x, 20.x]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}

      - name: Install dependencies
        run: npm ci

      - name: Build CLI
        run: npm run build

      - name: Run validation tests
        run: npm run validate:commands

      - name: Upload results
        uses: actions/upload-artifact@v3
        with:
          name: validation-results-${{ github.sha }}
          path: validation-results/
```

### 4. Results Collection and Reporting

#### Results Schema
```typescript
// validation/schemas.ts
export interface ValidationResult {
  timestamp: string;
  environment: {
    os: string;
    nodeVersion: string;
    cliVersion: string;
  };
  summary: {
    totalCommands: number;
    passed: number;
    failed: number;
    skipped: number;
    successRate: number;
  };
  commands: CommandResult[];
  issues: ValidationIssue[];
  recommendations: string[];
}

export interface CommandResult {
  command: string;
  category: string;
  priority: string;
  status: 'passed' | 'failed' | 'skipped' | 'blocked';
  exitCode: number;
  duration: number;
  output: string;
  error?: string;
  validationChecks: ValidationCheckResult[];
  lastTested: string;
  reproduction?: string;
}

export interface ValidationIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: 'documentation' | 'implementation' | 'environment' | 'dependency';
  command: string;
  description: string;
  reproduction: string;
  expected: string;
  actual: string;
  suggestedFix?: string;
}
```

#### Report Generator
```typescript
// validation/report-generator.ts
export class ValidationReporter {
  generateMarkdownReport(results: ValidationResult): string {
    return `# CLI Validation Report

**Date**: ${results.timestamp}
**Environment**: ${results.environment.os} - Node ${results.environment.nodeVersion}
**CLI Version**: ${results.environment.cliVersion}

## Summary

- **Total Commands**: ${results.summary.totalCommands}
- **Passed**: ${results.summary.passed} ✅
- **Failed**: ${results.summary.failed} ❌
- **Skipped**: ${results.summary.skipped} ⏭️
- **Success Rate**: ${results.summary.successRate}%

## Issues Found

${this.formatIssues(results.issues)}

## Command Results

${this.formatCommandResults(results.commands)}
`;
  }

  generateJSONReport(results: ValidationResult): string {
    return JSON.stringify(results, null, 2);
  }

  generateHTMLReport(results: ValidationResult): string {
    // HTML report generation logic
  }
}
```

### 5. Issue Tracking and Management

#### Issue Classification System
```typescript
// validation/issue-tracker.ts
export enum IssueSeverity {
  CRITICAL = 'critical',    // Blocks all functionality
  HIGH = 'high',          // Major functionality broken
  MEDIUM = 'medium',      // Minor issues, workarounds exist
  LOW = 'low'            // Cosmetic or documentation issues
}

export enum IssueType {
  DOCUMENTATION = 'documentation',  // Docs don't match implementation
  IMPLEMENTATION = 'implementation', // Code doesn't work as expected
  ENVIRONMENT = 'environment',     // Setup or dependency issues
  DEPENDENCY = 'dependency',      // Third-party package issues
  PERFORMANCE = 'performance'      // Speed or resource issues
}

export interface ValidationIssue {
  id: string;
  severity: IssueSeverity;
  type: IssueType;
  command: string;
  title: string;
  description: string;
  reproduction: string;
  expected: string;
  actual: string;
  suggestedFix?: string;
  assignee?: string;
  status: 'open' | 'in-progress' | 'resolved' | 'wontfix';
  createdAt: string;
  updatedAt: string;
  labels: string[];
}
```

#### Automated Issue Creation
```typescript
// validation/github-integration.ts
export class GitHubIssueCreator {
  async createIssue(issue: ValidationIssue): Promise<string> {
    const issueBody = `
## Issue Description
${issue.description}

## Severity
${issue.severity} - ${this.getSeverityDescription(issue.severity)}

## Reproduction Steps
\`\`\`bash
${issue.reproduction}
\`\`\`

## Expected Behavior
${issue.expected}

## Actual Behavior
${issue.actual}

## Suggested Fix
${issue.suggestedFix || 'None provided'}

## Environment
- CLI Version: ${await this.getCLIVersion()}
- Node.js Version: ${process.version}
- OS: ${process.platform}

## Labels
${issue.labels.map(label => `\`${label}\``).join(', ')}

---

This issue was automatically generated by CLI validation tests.
`;

    const response = await fetch('https://api.github.com/repos/your-org/mq-webkit/issues', {
      method: 'POST',
      headers: {
        'Authorization': `token ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: issue.title,
        body: issueBody,
        labels: issue.labels
      })
    });

    const data = await response.json();
    return data.html_url;
  }
}
```

## Validation Procedures

### 1. Pre-Validation Checklist

#### Environment Verification
- [ ] Node.js 18+ installed
- [ ] Package manager available (bun/npm/yarn/pnpm)
- [ ] WebKit source code accessible
- [ ] Write permissions in target directories
- [ ] Network access for package installation
- [ ] Sufficient disk space (500MB+)

#### CLI Build Verification
- [ ] Dependencies install successfully
- [ ] CLI builds without errors
- [ ] CLI executes and shows help
- [ ] Version command works
- [ ] No startup errors or warnings

#### Test Data Preparation
- [ ] Test project templates available
- [ ] Mock components and themes ready
- [ ] Sample configuration files prepared
- [ ] Validation environment clean

### 2. Validation Execution Process

#### Phase 1: Foundation Commands (Critical)
```bash
# 1. CLI Basics
npx tsx src/cli/index.ts --version
npx tsx src/cli/index.ts --help

# 2. Installation Methods
alias webkit="npx tsx $(pwd)/src/cli/index.ts"
webkit --version
webkit --help

# 3. Project Initialization (Critical Path)
webkit init test-project --template base --non-interactive
```

#### Phase 2: Core Functionality (High Priority)
```bash
# 1. Component Management
cd test-project
webkit list components
webkit component add navigation
webkit component add hero footer contact-form

# 2. Page Management
webkit page create about contact services
webkit page create blog/[slug] --dynamic

# 3. Development Workflow
webkit dev &
webkit build
webkit preview &
```

#### Phase 3: Advanced Features (Medium Priority)
```bash
# 1. Theme Management
webkit list themes
webkit theme apply corporate

# 2. Configuration Management
webkit config validate
webkit config show

# 3. Module and Template Management
webkit module install blog
webkit template create my-template
```

#### Phase 4: Testing and Optimization (Low Priority)
```bash
# 1. Testing Commands
webkit test --coverage
webkit test e2e

# 2. Performance Commands
webkit test performance
webkit build --optimize

# 3. Health Checks
webkit health check
```

### 3. Post-Validation Analysis

#### Results Compilation
1. Collect all test results
2. Calculate success rates
3. Identify patterns and common issues
4. Categorize issues by severity and type

#### Issue Prioritization
1. **Critical Issues**: Block basic functionality
2. **High Issues**: Break major workflows
3. **Medium Issues**: Minor functionality problems
4. **Low Issues**: Documentation or cosmetic issues

#### Report Generation
1. Create comprehensive validation report
2. Generate issue tickets for critical problems
3. Update documentation with known issues
4. Provide recommendations for fixes

### 4. Ongoing Maintenance

#### Scheduled Validation
```bash
# Run daily validation
0 2 * * * cd /path/to/mq-webkit && npm run validate:commands

# Run weekly comprehensive validation
0 0 * * 0 cd /path/to/mq-webkit && npm run validate:comprehensive
```

#### Trigger-Based Validation
- Before releases
- After significant code changes
- When documentation is updated
- When new commands are added

#### Continuous Integration
- Validate on every pull request
- Test on multiple platforms
- Monitor performance trends
- Track success rates over time

## Success Metrics

### Validation Coverage
- **Command Coverage**: 100% of documented commands tested
- **Platform Coverage**: All supported operating systems
- **Environment Coverage**: Different Node.js versions and package managers

### Quality Metrics
- **Success Rate**: 95%+ of commands working correctly
- **Response Time**: All commands complete within reasonable time
- **Error Handling**: Clear, actionable error messages
- **Documentation Accuracy**: 100% match between docs and behavior

### Maintenance Metrics
- **Issue Resolution Time**: Critical issues resolved within 24 hours
- **Test Execution Time**: Full validation completes in under 30 minutes
- **False Positive Rate**: Less than 5% of reported issues are invalid
- **Automation Coverage**: 90%+ of validation process automated

## Implementation Plan

### Phase 1: Core Framework (Week 1)
- [ ] Implement command extraction script
- [ ] Create test environment setup
- [ ] Build basic test runner
- [ ] Set up results collection

### Phase 2: Comprehensive Testing (Week 2)
- [ ] Implement all command tests
- [ ] Add validation checks
- [ ] Create reporting system
- [ ] Set up CI integration

### Phase 3: Automation and Maintenance (Week 3)
- [ ] Implement issue tracking integration
- [ ] Add scheduled validation
- [ ] Create performance monitoring
- [ ] Document procedures

### Phase 4: Enhancement and Optimization (Week 4)
- [ ] Add cross-platform testing
- [ ] Implement parallel execution
- [ ] Create visualization dashboards
- [ ] Optimize performance

## Conclusion

This validation framework provides comprehensive procedures for ensuring CLI documentation accuracy and functionality. By implementing systematic testing, automated reporting, and ongoing maintenance, the WebKit CLI can maintain high quality and reliability for users.

The framework is designed to be:
- **Comprehensive**: Covers all documented commands and scenarios
- **Automated**: Minimizes manual effort and human error
- **Scalable**: Can grow with the CLI feature set
- **Maintainable**: Easy to update and extend
- **Actionable**: Provides clear guidance for issue resolution

With this framework in place, the WebKit CLI project can ensure that documentation remains accurate, functionality works as expected, and users have a reliable experience.