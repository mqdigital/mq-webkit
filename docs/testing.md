# WebKit CLI Testing Framework Documentation

## Overview

The WebKit CLI includes a comprehensive testing framework designed to ensure the reliability, performance, and maintainability of the CLI tool and generated websites. This framework provides multiple testing approaches, detailed reporting, and validation mechanisms.

## Testing Philosophy

Our testing approach follows these principles:

- **Test-Driven Development (TDD)**: Tests are written before implementation
- **Comprehensive Coverage**: Test all components, functions, and workflows
- **Contract Testing**: Validate API contracts and interfaces
- **Integration Testing**: Ensure complete CLI workflows work correctly
- **Performance Testing**: Benchmark and optimize performance
- **Production Readiness**: Validate deployment and production scenarios

## Test Categories

### 1. Unit Tests
Location: `tests/unit/`

Test individual functions and components in isolation.

```bash
# Run unit tests
bun test --unit

# Run specific unit test file
bun test tests/unit/test-command-parser.js
```

**Example:**
```javascript
import { describe, it, expect } from 'vitest';
import { parseCommand } from '../../src/cli/utils/command-parser.js';

describe('Command Parser', () => {
  it('should parse simple commands correctly', () => {
    const result = parseCommand('webkit init my-project');
    expect(result.command).toBe('init');
    expect(result.args).toEqual(['my-project']);
  });
});
```

### 2. Integration Tests
Location: `tests/integration/`

Test complete CLI workflows and command sequences.

```bash
# Run integration tests
bun test --integration

# Run specific integration test
bun test tests/integration/cli-workflow.test.js
```

**Key Integration Tests:**
- Complete project creation workflows
- Module management scenarios
- Content creation and editing
- Build and deployment processes
- Error handling and recovery

### 3. Contract Tests
Location: `tests/contract/`

Validate API contracts and service interfaces.

```bash
# Run contract tests
bun test tests/contract/**/*.js
```

**Contract Tests Include:**
- API endpoint validation
- Request/response format verification
- Error handling validation
- Authentication and authorization

### 4. End-to-End Tests
Location: `tests/e2e/`

Test complete user scenarios from start to finish.

```bash
# Run E2E tests
bun test --e2e
```

### 5. Performance Tests
Location: `tests/performance/`

Benchmark performance and identify optimization opportunities.

```bash
# Run performance tests
bun test --performance
```

## Test Framework Architecture

### Core Components

#### Test Framework (`tests/framework/`)
- **Models**: Data structures for tests, sessions, results
- **Services**: Test execution and management services
- **Utilities**: Helper functions and utilities
- **Executors**: Test execution engines
- **Reporting**: Report generation and visualization

#### Key Classes

**TestSessionManager**
```javascript
import { TestSessionManager } from '../tests/framework/test-session.js';

const sessionManager = new TestSessionManager();
const session = await sessionManager.createSession({
  name: 'Test Session',
  tests: ['test1', 'test2'],
  environment: 'testing'
});
```

**CLIIntegrationTestManager**
```javascript
import { CLIIntegrationTestManager } from '../tests/framework/validation/cli-integration.js';

const testManager = new CLIIntegrationTestManager();
const result = await testManager.executeCommand('webkit', ['init', 'test-project']);
```

**Report Generators**
```javascript
import { HTMLReportGenerator } from '../tests/reports/html-generator.js';

const generator = new HTMLReportGenerator();
const reportPath = await generator.generateReport(testData);
```

## Test Configuration

### Vitest Configuration

The framework uses Vitest for test execution. Configuration is in `vitest.config.js`:

```javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.js'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['tests/framework/**']
    }
  }
});
```

### Test Environment Setup

Tests run in isolated environments with cleanup:

```javascript
import { TestEnvironmentManager } from '../tests/framework/setup/test-environment.js';

beforeEach(async () => {
  envManager = new TestEnvironmentManager();
  await envManager.setup();
});

afterEach(async () => {
  await envManager.cleanup();
});
```

## Running Tests

### Basic Test Execution

```bash
# Run all tests
bun test

# Run tests with coverage
bun test --coverage

# Run tests in watch mode
bun test --watch

# Run tests with verbose output
bun test --verbose
```

### Category-Specific Testing

```bash
# Run framework tests
bun test tests/framework/**/*.js

# Run contract tests
bun test tests/contract/**/*.js

# Run integration tests
bun test tests/integration/**/*.js

# Run validation tests
bun test tests/validation/**/*.js
```

### Performance Testing

```bash
# Run performance benchmarks
bun test tests/performance/**/*.js

# Run with performance profiling
bun test --profile
```

## Test Reporting

### HTML Reports

Generate comprehensive HTML reports with visualizations:

```javascript
import { HTMLReportGenerator } from '../tests/reports/html-generator.js';

const generator = new HTMLReportGenerator({
  includeCharts: true,
  includeMetrics: true,
  theme: 'dark'
});

const reportPath = await generator.generateReport(testData);
```

### JSON Reports

Generate structured JSON reports for programmatic analysis:

```javascript
import { JSONReportGenerator } from '../tests/reports/json-generator.js';

const generator = new JSONReportGenerator({
  includeRawData: true,
  includeMetrics: true,
  format: 'pretty'
});

const reportPath = await generator.generateReport(testData);
```

### Dashboard

Interactive dashboard for real-time monitoring:

```javascript
import { TestDashboard } from '../tests/reports/dashboard.js';

const dashboard = new TestDashboard({
  port: 3000,
  autoRefresh: true,
  refreshInterval: 5000
});

await dashboard.initialize(testData);
await dashboard.startServer();
```

## Writing Tests

### Test Structure

Follow this structure for new tests:

```javascript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestEnvironmentManager } from '../tests/framework/setup/test-environment.js';

describe('Feature Being Tested', () => {
  let envManager;

  beforeEach(() => {
    envManager = new TestEnvironmentManager();
  });

  afterEach(async () => {
    await envManager.cleanup();
  });

  describe('Specific Scenario', () => {
    it('should do something expected', async () => {
      // Arrange
      const testData = { /* test data */ };

      // Act
      const result = await someFunction(testData);

      // Assert
      expect(result).toBe(expectedResult);
    });

    it('should handle edge cases', async () => {
      // Test edge cases
    });
  });
});
```

### Best Practices

1. **Arrange-Act-Assert Pattern**: Structure tests clearly
2. **Descriptive Names**: Use clear, descriptive test names
3. **Test Isolation**: Each test should be independent
4. **Mock External Dependencies**: Use mocks for external services
5. **Error Testing**: Test both success and failure scenarios
6. **Performance Considerations**: Include performance assertions
7. **Cleanup**: Always clean up test data and resources

### Example: CLI Command Test

```javascript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CLIIntegrationTestManager } from '../tests/framework/validation/cli-integration.js';

describe('CLI Command: webkit init', () => {
  let testManager;

  beforeEach(() => {
    testManager = new CLIIntegrationTestManager();
  });

  afterEach(async () => {
    await testManager.cleanup();
  });

  it('should create a new project successfully', async () => {
    // Act
    const result = await testManager.executeCommand('webkit', ['init', 'test-project']);

    // Assert
    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('Project created successfully');
    expect(result.output).toContain('test-project');
  });

  it('should validate project name', async () => {
    // Act
    const result = await testManager.executeCommand('webkit', ['init', '']);

    // Assert
    expect(result.exitCode).toBe(1);
    expect(result.output).toContain('Project name is required');
  });

  it('should handle existing project directory', async () => {
    // Arrange
    await testManager.executeCommand('webkit', ['init', 'existing-project']);

    // Act
    const result = await testManager.executeCommand('webkit', ['init', 'existing-project']);

    // Assert
    expect(result.exitCode).toBe(1);
    expect(result.output).toContain('Project already exists');
  });
});
```

## Test Data Management

### Test Fixtures

Use fixtures for consistent test data:

```javascript
// tests/fixtures/test-data.js
export const testProjects = [
  {
    name: 'blog-project',
    template: 'blog',
    modules: ['blog', 'analytics']
  },
  {
    name: 'business-project',
    template: 'business',
    modules: ['projects', 'testimonials']
  }
];

export const testCommands = [
  {
    command: 'webkit init',
    args: ['test-project'],
    expectedExitCode: 0
  },
  {
    command: 'webkit add',
    args: ['blog'],
    expectedExitCode: 0
  }
];
```

### Mock Data

Use mocks for external dependencies:

```javascript
import { vi } from 'vitest';
import { fileSystem } from '../src/utils/file-system.js';

vi.mock('../src/utils/file-system.js', () => ({
  fileSystem: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
    exists: vi.fn()
  }
}));
```

## Performance Testing

### Benchmark Tests

```javascript
import { describe, it, expect } from 'vitest';
import { PerformanceBenchmarkValidator } from '../tests/framework/validation/performance-benchmark.js';

describe('Performance Benchmarks', () => {
  it('should meet performance requirements for project creation', async () => {
    const validator = new PerformanceBenchmarkValidator();

    const result = await validator.benchmark({
      name: 'Project Creation',
      iterations: 10,
      operation: async () => {
        // Execute project creation
      }
    });

    expect(result.averageTime).toBeLessThan(5000); // 5 seconds
    expect(result.successRate).toBeGreaterThan(0.95); // 95% success
  });
});
```

### Memory Usage Testing

```javascript
it('should not exceed memory limits', async () => {
  const before = process.memoryUsage();

  // Execute memory-intensive operation

  const after = process.memoryUsage();
  const memoryIncrease = after.heapUsed - before.heapUsed;

  expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024); // 10MB
});
```

## Continuous Integration

### GitHub Actions Configuration

```yaml
name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'

      - name: Install Bun
        uses: antonybudianto/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Run tests
        run: bun test --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v2
```

## Test Documentation

### Documenting Tests

Each test file should include:

1. **Purpose**: What the test validates
2. **Dependencies**: Required setup or data
3. **Scenarios**: Test cases covered
4. **Expected Outcomes**: What constitutes success

```javascript
/**
 * Tests the project initialization functionality
 *
 * Purpose: Validate that webkit init creates projects correctly
 * Dependencies: Clean test environment, CLI installed
 * Scenarios:
 *   - Successful project creation
 *   - Invalid project name handling
 *   - Existing directory handling
 * Expected Outcomes: Projects created with correct structure
 */
describe('Project Initialization', () => {
  // Test implementation
});
```

## Troubleshooting

### Common Issues

**Tests Running Slowly**
- Check for unnecessary I/O operations
- Use mocks for external dependencies
- Optimize test data setup

**Flaky Tests**
- Ensure proper test isolation
- Check for race conditions
- Use proper async/await handling

**Memory Issues**
- Check for memory leaks in tests
- Ensure proper cleanup
- Use performance monitoring

### Debug Mode

Run tests with debugging enabled:

```bash
bun test --debug
bun test --inspect
```

## Contributing to Tests

### Adding New Tests

1. Identify the test category (unit, integration, contract, etc.)
2. Choose appropriate location in test directory
3. Follow the established test structure
4. Include comprehensive test cases
5. Add documentation and comments
6. Ensure tests run independently

### Test Review Checklist

- [ ] Tests cover all scenarios
- [ ] Tests are independent and isolated
- [ ] Proper error handling is tested
- [ ] Performance considerations are included
- [ ] Documentation is complete
- [ ] Tests run reliably in CI/CD

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Best Practices](https://testing-library.com/)
- [Performance Testing Guide](https://web.dev/performance/)
- [Webkit CLI Source Code](https://github.com/your-org/webkit-cli)

---

Last updated: ${new Date().toISOString().split('T')[0]}