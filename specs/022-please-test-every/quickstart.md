# Quickstart Guide: Comprehensive CLI Testing

This guide demonstrates how to use the comprehensive CLI testing system to validate WebKit CLI functionality.

## Prerequisites

- Node.js (v18+)
- WebKit CLI installed locally
- Access to the testing framework

## Basic Usage

### 1. Run Complete Test Suite

Execute all tests to validate CLI functionality:

```bash
# Run complete test suite
npm run test:cli:comprehensive

# Run with verbose output
npm run test:cli:comprehensive -- --verbose

# Run without cleanup (keep test projects for debugging)
npm run test:cli:comprehensive -- --no-cleanup
```

### 2. Run Specific Test Categories

Test specific areas of CLI functionality:

```bash
# Test help commands
npm run test:cli:help

# Test template functionality
npm run test:cli:templates

# Test project initialization
npm run test:cli:init

# Test module installation
npm run test:cli:modules

# Test page creation
npm run test:cli:pages

# Test build and development
npm run test:cli:build
```

### 3. Generate Test Report

Create a comprehensive test report:

```bash
# Generate HTML report
npm run test:cli:report

# Generate JSON report for analysis
npm run test:cli:report -- --format json

# Generate summary only
npm run test:cli:report -- --summary
```

## Test Output

### Successful Test Output

```
✅ Test Suite: Comprehensive CLI Testing
📊 Total Tests: 86
✅ Passed: 86
❌ Failed: 0
⏭️  Skipped: 0
📈 Success Rate: 100%

🏆 Production Ready: YES
```

### Detailed Results

```
Test Results by Category:
┌─────────────┬──────┬────────┬────────┬─────────┐
│ Category    │ Total │ Passed │ Failed │ Success │
├─────────────┼──────┼────────┼────────┼─────────┤
│ HELP        │ 8     │ 8      │ 0      │ 100%    │
│ TEMPLATE    │ 12    │ 12     │ 0      │ 100%    │
│ INIT        │ 24    │ 24     │ 0      │ 100%    │
│ MODULE      │ 18    │ 18     │ 0      │ 100%    │
│ PAGE        │ 16    │ 16     │ 0      │ 100%    │
│ BUILD       │ 8     │ 8      │ 0      │ 100%    │
└─────────────┴──────┴────────┴────────┴─────────┘
```

## Understanding Test Results

### Test Status Indicators

- ✅ **PASSED**: Command executed successfully with expected results
- ❌ **FAILED**: Command failed or produced unexpected results
- ⏭️ **SKIPPED**: Test skipped due to missing prerequisites
- 🔄 **RUNNING**: Test currently in progress

### Success Criteria

A test is considered successful if:

1. **Command Execution**: CLI command returns exit code 0
2. **Expected Output**: Command produces expected output/messages
3. **File Creation**: Required files are created (for project/page creation)
4. **Dependencies**: Required dependencies are installed correctly
5. **Build Success**: Generated projects build without errors
6. **Runtime**: Development server starts successfully

### Production Readiness

The CLI is considered production ready when:

- All **CRITICAL** priority tests pass
- Overall success rate ≥ 95%
- All template tests pass
- All module tests pass
- Build tests pass for all templates

## Troubleshooting

### Common Issues

**Test Projects Not Cleaning Up**
```bash
# Manually clean test projects
rm -rf /tmp/webkit-test-*
```

**Permission Errors**
```bash
# Fix permissions
sudo chown -R $USER:$USER /tmp/webkit-test-*
```

**Missing Dependencies**
```bash
# Install CLI dependencies
npm install
```

**CLI Not Found**
```bash
# Link CLI globally
npm link
```

### Debug Mode

Run tests with debug output for troubleshooting:

```bash
# Enable debug mode
npm run test:cli:comprehensive -- --debug

# Keep test projects for inspection
npm run test:cli:comprehensive -- --no-cleanup

# Detailed logging
npm run test:cli:comprehensive -- --verbose --debug
```

## Integration with CI/CD

### GitHub Actions Example

```yaml
name: CLI Testing
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run comprehensive tests
        run: npm run test:cli:comprehensive

      - name: Generate test report
        run: npm run test:cli:report

      - name: Upload test results
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: test-results/
```

## Custom Test Suites

Create custom test configurations:

```javascript
// custom-test-config.js
module.exports = {
  include: ['HELP', 'TEMPLATE', 'INIT'],
  exclude: ['BUILD'],
  parallel: true,
  timeout: 30000,
  retries: 3
};
```

Run custom configuration:

```bash
npm run test:cli:custom -- --config custom-test-config.js
```

## Next Steps

After running tests:

1. **Review Results**: Check test report for any failures
2. **Fix Issues**: Address any failed tests
3. **Re-run Tests**: Verify fixes work correctly
4. **Generate Report**: Create final validation report
5. **Deploy**: Release CLI with confidence

For more detailed information, see the full test documentation and API reference.