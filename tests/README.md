# WebKit Test Suite

This directory contains comprehensive tests for the WebKit CLI tool and component library.

## Test Structure

```
tests/
├── unit/           # Unit tests for individual functions and components
│   ├── services/   # Service layer tests
│   ├── commands/   # CLI command tests
│   └── lib/        # Library function tests
├── integration/    # Integration tests for multiple components working together
├── contract/       # Contract tests for API endpoints
├── e2e/           # End-to-end tests for complete user workflows
├── performance/   # Performance and load testing
├── setup.ts       # Global test setup and utilities
├── vitest.config.ts # Test configuration
└── README.md      # This file
```

## Test Categories

### Unit Tests (`tests/unit/`)
- Test individual functions and methods in isolation
- Mock all external dependencies
- Fast execution with complete coverage
- Located in `tests/unit/` directory

### Integration Tests (`tests/integration/`)
- Test multiple components working together
- Mock external services but test internal interactions
- Validate data flow between components
- Located in `tests/integration/` directory

### Contract Tests (`tests/contract/`)
- Test API contracts and interfaces
- Validate request/response formats
- Test error handling and edge cases
- Located in `tests/contract/` directory

### End-to-End Tests (`tests/e2e/`)
- Test complete user workflows
- Use actual CLI commands and real file system
- Test from user perspective with minimal mocking
- Located in `tests/e2e/` directory

### Performance Tests (`tests/performance/`)
- Test command execution times
- Memory usage profiling
- Concurrent operation handling
- Large dataset performance
- Located in `tests/performance/` directory

## Running Tests

### Run All Tests
```bash
bun test
```

### Run Specific Test Categories
```bash
# Unit tests only
bun run test:unit

# Integration tests only
bun run test:integration

# Contract tests only
bun run test:contract

# End-to-end tests only
bun run test:e2e

# Performance tests only
bun run test:performance
```

### Run Tests with Coverage
```bash
bun run test:coverage
```

### Run Tests in Watch Mode
```bash
bun run test:watch
```

## Test Configuration

The test suite is configured in `vitest.config.ts`:

- **Environment**: Node.js for most tests, jsdom for browser-related tests
- **Coverage**: V8 provider with HTML, JSON, and text reports
- **Timeout**: 10 seconds default per test
- **Setup**: Global setup in `tests/setup.ts`

## Writing Tests

### Unit Test Example
```typescript
import { describe, it, expect, vi } from 'vitest';
import { TemplateService } from '@/src/services/template-service';

describe('TemplateService', () => {
  it('should create a project successfully', async () => {
    const service = new TemplateService();
    const result = await service.createProject({
      projectName: 'test-project',
      template: 'minimal'
    });

    expect(result.success).toBe(true);
    expect(result.projectPath).toContain('test-project');
  });
});
```

### Integration Test Example
```typescript
import { describe, it, expect } from 'vitest';
import { init } from '@/src/cli/commands/init';
import { existsSync } from 'fs-extra';

describe('CLI Workflow Integration', () => {
  it('should complete end-to-end project creation', async () => {
    const result = await init('integration-test', {
      template: 'minimal',
      packageManager: 'bun'
    });

    expect(result.success).toBe(true);
    expect(existsSync(result.projectPath)).toBe(true);
  });
});
```

### Contract Test Example
```typescript
import { describe, it, expect } from 'vitest';
import { createProject } from '@/src/api/projects';

describe('Projects API Contract', () => {
  it('should maintain consistent response format', async () => {
    const result = await createProject({
      name: 'Test Project',
      template: 'minimal'
    });

    expect(result).toHaveProperty('success');
    expect(result).toHaveProperty('project');

    if (result.success) {
      expect(result.project).toHaveProperty('id');
      expect(result.project).toHaveProperty('name');
    } else {
      expect(result).toHaveProperty('error');
    }
  });
});
```

## Test Utilities

### Setup and Cleanup
```typescript
import { setupTestEnvironment, cleanupTestEnvironment } from '@/tests/setup';

beforeEach(() => {
  setupTestEnvironment();
});

afterEach(() => {
  cleanupTestEnvironment();
});
```

### Mocking File System
```typescript
import { mockFileSystem } from '@/tests/setup';

const mockFs = mockFileSystem();
mockFs.existsSync.mockReturnValue(true);
mockFs.readFileSync.mockReturnValue('mock content');
```

### Mocking Child Processes
```typescript
import { mockExecSync } from '@/tests/setup';

const mockExec = mockExecSync('Success');
// Test code that calls execSync
expect(mockExec).toHaveBeenCalledWith('some command');
```

## Test Data

### Test Project Structure
```
test-temp/
├── test-project-1/     # Clean project for each test
├── test-project-2/     # Isolated test environments
└── .webkit/           # Mock configuration files
```

### Mock Data Files
- Configuration files in JSON format
- Component registry data
- Project metadata
- Template definitions

## Coverage Reports

Coverage reports are generated in `test-results/coverage/`:

- **HTML Report**: `coverage/index.html`
- **JSON Report**: `coverage/coverage-final.json`
- **Text Report**: Console output

### Coverage Goals
- **Overall Coverage**: 90%+
- **Critical Paths**: 95%+
- **Error Handling**: 100%

## Performance Benchmarks

Performance tests measure:

- **Command Execution Time**: Help command < 2s, Init command < 30s
- **Memory Usage**: < 100MB increase per command
- **Concurrent Operations**: Handle multiple simultaneous commands
- **Large Projects**: Efficient handling of 1000+ components

## Debugging Tests

### Verbose Output
```bash
bun test --reporter=verbose
```

### Specific Test File
```bash
bun test tests/unit/services/template-service.test.ts
```

### Debug Mode
```bash
bun test --inspect-brk
```

## Continuous Integration

The test suite is designed to run in CI/CD environments:

- **Fast Execution**: Unit tests run in < 30 seconds
- **Parallel Execution**: Tests run in parallel where possible
- **Artifacts**: Coverage reports and test results are saved
- **Environment Agnostic**: Works in Docker, GitHub Actions, etc.

## Contributing

### Adding New Tests
1. Choose appropriate test category (unit/integration/contract/e2e/performance)
2. Follow existing naming conventions
3. Include setup and cleanup
4. Add coverage for new features
5. Update documentation

### Test Best Practices
- **Isolation**: Each test should be independent
- **Atomic**: Test one thing at a time
- **Descriptive**: Clear test names and descriptions
- **Complete**: Cover happy path and error cases
- **Fast**: Keep unit tests under 100ms each

## Troubleshooting

### Common Issues
- **Test Timeout**: Increase timeout in `vitest.config.ts`
- **Mock Conflicts**: Clear mocks in `afterEach`
- **File Permissions**: Use mock file system for tests
- **Environment Issues**: Use setup/teardown functions

### Getting Help
- Check existing test patterns
- Review Vitest documentation
- Run tests with verbose output
- Use debug breakpoints for complex issues