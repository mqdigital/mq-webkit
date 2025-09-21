# WebKit CLI Integration Testing Guide

This guide provides comprehensive testing strategies for validating WebKit CLI functionality and ensuring end-to-end workflows work correctly.

## Testing Philosophy

WebKit CLI follows a comprehensive testing approach:

- **Unit Tests**: Individual function and component testing
- **Integration Tests**: Command and workflow validation
- **E2E Tests**: Complete user journey testing
- **Performance Tests**: CLI command optimization
- **Cross-Platform Tests**: Multi-environment validation

## Quick Test Checklist

```bash
# Essential tests to run after any changes
webkit health check                    # ✅ System health
webkit config validate                 # ✅ Configuration
webkit component list                  # ✅ Components
webkit page list                       # ✅ Pages
webkit build                           # ✅ Build process
webkit test                            # ✅ Unit tests
```

## Test Categories

### 1. Installation and Setup Tests

#### Test: CLI Installation
```bash
#!/bin/bash
# test-installation.sh

echo "🧪 Testing WebKit CLI Installation..."

# Test 1: Check if CLI is available
if command -v webkit &> /dev/null; then
    echo "✅ WebKit CLI is available"
else
    echo "❌ WebKit CLI not found"
    exit 1
fi

# Test 2: Check CLI version
webkit --version
if [ $? -eq 0 ]; then
    echo "✅ CLI version check passed"
else
    echo "❌ CLI version check failed"
    exit 1
fi

# Test 3: Check CLI help
webkit --help
if [ $? -eq 0 ]; then
    echo "✅ CLI help command works"
else
    echo "❌ CLI help command failed"
    exit 1
fi

echo "✅ All installation tests passed"
```

#### Test: Source Installation
```bash
#!/bin/bash
# test-source-installation.sh

echo "🧪 Testing Source Installation..."

# Navigate to source directory
cd /path/to/mq-webkit

# Test 1: Install dependencies
bun install
if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Dependency installation failed"
    exit 1
fi

# Test 2: Build CLI
bun run build
if [ $? -eq 0 ]; then
    echo "✅ CLI built successfully"
else
    echo "❌ CLI build failed"
    exit 1
fi

# Test 3: Test CLI directly
npx tsx src/cli/index.ts --help
if [ $? -eq 0 ]; then
    echo "✅ Direct CLI execution works"
else
    echo "❌ Direct CLI execution failed"
    exit 1
fi

echo "✅ Source installation tests passed"
```

### 2. Project Initialization Tests

#### Test: Basic Project Creation
```bash
#!/bin/bash
# test-project-init.sh

echo "🧪 Testing Project Initialization..."

PROJECT_NAME="test-init-project"

# Clean up any existing project
rm -rf "$PROJECT_NAME"

# Test 1: Create basic project
webkit init "$PROJECT_NAME" --template base --non-interactive
if [ $? -eq 0 ] && [ -d "$PROJECT_NAME" ]; then
    echo "✅ Basic project creation successful"
else
    echo "❌ Basic project creation failed"
    exit 1
fi

# Test 2: Check project structure
cd "$PROJECT_NAME"

REQUIRED_FILES=(
    "webkit.config.json"
    "src/config.ts"
    "src/nav.ts"
    "package.json"
    "svelte.config.js"
    "tailwind.config.js"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        exit 1
    fi
done

# Test 3: Check directories
REQUIRED_DIRS=(
    "src/components/ui"
    "src/routes"
    "src/lib"
    "static"
)

for dir in "${REQUIRED_DIRS[@]}"; do
    if [ -d "$dir" ]; then
        echo "✅ $dir directory exists"
    else
        echo "❌ $dir directory missing"
        exit 1
    fi
done

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Project initialization tests passed"
```

#### Test: Project with Theme
```bash
#!/bin/bash
# test-project-with-theme.sh

echo "🧪 Testing Project with Theme Configuration..."

PROJECT_NAME="test-theme-project"

# Clean up
rm -rf "$PROJECT_NAME"

# Test 1: Create project with theme
webkit init "$PROJECT_NAME" --template base --theme corporate --port 3001 --non-interactive
if [ $? -eq 0 ]; then
    echo "✅ Project with theme created successfully"
else
    echo "❌ Project with theme creation failed"
    exit 1
fi

# Test 2: Verify theme configuration
cd "$PROJECT_NAME"

# Check webkit.config.json for theme settings
if grep -q "corporate" webkit.config.json; then
    echo "✅ Theme configuration applied to webkit.config.json"
else
    echo "❌ Theme not found in webkit.config.json"
    exit 1
fi

# Test 3: Verify CSS theme variables
if grep -q "corporate" src/app.css; then
    echo "✅ Theme CSS variables applied"
else
    echo "❌ Theme CSS variables not applied"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Project with theme tests passed"
```

### 3. Component Management Tests

#### Test: Component Addition
```bash
#!/bin/bash
# test-component-addition.sh

echo "🧪 Testing Component Addition..."

PROJECT_NAME="test-components-project"

# Create test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test 1: Add single component
webkit component add navigation --non-interactive
if [ $? -eq 0 ] && [ -d "src/components/ui/navigation" ]; then
    echo "✅ Single component addition successful"
else
    echo "❌ Single component addition failed"
    exit 1
fi

# Test 2: Add multiple components
webkit component add hero footer button card --non-interactive
if [ $? -eq 0 ]; then
    echo "✅ Multiple components addition successful"
else
    echo "❌ Multiple components addition failed"
    exit 1
fi

# Test 3: Verify component structure
COMPONENTS=("navigation" "hero" "footer" "button" "card")

for component in "${COMPONENTS[@]}"; do
    if [ -d "src/components/ui/$component" ]; then
        echo "✅ $component directory exists"

        # Check required files
        REQUIRED_FILES=("index.ts" "types.ts")
        for file in "${REQUIRED_FILES[@]}"; do
            if [ -f "src/components/ui/$component/$file" ]; then
                echo "✅ $component/$file exists"
            else
                echo "❌ $component/$file missing"
                exit 1
            fi
        done
    else
        echo "❌ $component directory missing"
        exit 1
    fi
done

# Test 4: Check main index.ts exports
if grep -q "navigation" src/components/ui/index.ts; then
    echo "✅ Components exported in main index.ts"
else
    echo "❌ Components not exported in main index.ts"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Component addition tests passed"
```

#### Test: Component List and Remove
```bash
#!/bin/bash
# test-component-management.sh

echo "🧪 Testing Component Management..."

PROJECT_NAME="test-component-mgmt"

# Create test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test 1: List available components
webkit list components
if [ $? -eq 0 ]; then
    echo "✅ Component list command works"
else
    echo "❌ Component list command failed"
    exit 1
fi

# Test 2: Add components for removal test
webkit component add navigation hero --non-interactive

# Test 3: List installed components
webkit component list
if [ $? -eq 0 ]; then
    echo "✅ Installed component list works"
else
    echo "❌ Installed component list failed"
    exit 1
fi

# Test 4: Remove component
webkit component remove navigation --non-interactive
if [ $? -eq 0 ]; then
    echo "✅ Component removal successful"
else
    echo "❌ Component removal failed"
    exit 1
fi

# Test 5: Verify component was removed
if [ ! -d "src/components/ui/navigation" ]; then
    echo "✅ Component directory properly removed"
else
    echo "❌ Component directory still exists after removal"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Component management tests passed"
```

### 4. Page Management Tests

#### Test: Page Creation
```bash
#!/bin/bash
# test-page-creation.sh

echo "🧪 Testing Page Creation..."

PROJECT_NAME="test-pages-project"

# Create test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test 1: Create basic pages
webkit page create about contact services --non-interactive
if [ $? -eq 0 ]; then
    echo "✅ Basic page creation successful"
else
    echo "❌ Basic page creation failed"
    exit 1
fi

# Test 2: Verify page structure
PAGES=("about" "contact" "services")

for page in "${PAGES[@]}"; do
    if [ -f "src/routes/$page/+page.svelte" ]; then
        echo "✅ $page page created successfully"
    else
        echo "❌ $page page not created"
        exit 1
    fi
done

# Test 3: Create dynamic routes
webkit page create blog/[slug] --dynamic --non-interactive
if [ $? -eq 0 ] && [ -f "src/routes/blog/[slug]/+page.svelte" ]; then
    echo "✅ Dynamic route creation successful"
else
    echo "❌ Dynamic route creation failed"
    exit 1
fi

# Test 4: Create pages with specific layout
webkit page create admin/dashboard --layout admin --non-interactive
if [ $? -eq 0 ]; then
    echo "✅ Page with custom layout creation successful"
else
    echo "❌ Page with custom layout creation failed"
    exit 1
fi

# Test 5: List created pages
webkit page list
if [ $? -eq 0 ]; then
    echo "✅ Page list command works"
else
    echo "❌ Page list command failed"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Page creation tests passed"
```

### 5. Build and Development Tests

#### Test: Development Server
```bash
#!/bin/bash
# test-dev-server.sh

echo "🧪 Testing Development Server..."

PROJECT_NAME="test-dev-server"

# Create test project with components
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

webkit component add navigation hero --non-interactive

# Test 1: Start development server
webkit dev --port 3002 &
DEV_PID=$!

# Wait for server to start
sleep 5

# Test 2: Check if server is responding
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3002 | grep -q "200\|302"; then
    echo "✅ Development server is running and responding"
else
    echo "❌ Development server not responding"
    kill $DEV_PID 2>/dev/null || true
    exit 1
fi

# Test 3: Test specific pages
PAGES_TO_TEST=("/" "/about" "/contact")

for page in "${PAGES_TO_TEST[@]}"; do
    if curl -s -o /dev/null -w "%{http_code}" "http://localhost:3002$page" | grep -q "200\|302"; then
        echo "✅ Page $page is accessible"
    else
        echo "❌ Page $page is not accessible"
        kill $DEV_PID 2>/dev/null || true
        exit 1
    fi
done

# Test 4: Stop server gracefully
kill $DEV_PID 2>/dev/null || true
wait $DEV_PID 2>/dev/null || true

echo "✅ Development server tests passed"

cd ..
rm -rf "$PROJECT_NAME"
```

#### Test: Build Process
```bash
#!/bin/bash
# test-build-process.sh

echo "🧪 Testing Build Process..."

PROJECT_NAME="test-build-project"

# Create comprehensive test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Add components and pages
webkit component add navigation hero footer button card --non-interactive
webkit page create about contact services --non-interactive

# Test 1: Standard build
webkit build
if [ $? -eq 0 ]; then
    echo "✅ Standard build successful"
else
    echo "❌ Standard build failed"
    exit 1
fi

# Test 2: Check build output
if [ -d ".svelte-kit/build" ] || [ -d "build" ]; then
    echo "✅ Build output directory exists"
else
    echo "❌ Build output directory missing"
    exit 1
fi

# Test 3: Build with minification
webkit build --minify
if [ $? -eq 0 ]; then
    echo "✅ Minified build successful"
else
    echo "❌ Minified build failed"
    exit 1
fi

# Test 4: Build with source maps
webkit build --sourcemap
if [ $? -eq 0 ]; then
    echo "✅ Build with source maps successful"
else
    echo "❌ Build with source maps failed"
    exit 1
fi

# Test 5: Production build
NODE_ENV=production webkit build --minify --sourcemap=false
if [ $? -eq 0 ]; then
    echo "✅ Production build successful"
else
    echo "❌ Production build failed"
    exit 1
fi

# Test 6: Preview build
webkit preview --port 4173 &
PREVIEW_PID=$!
sleep 3

if curl -s -o /dev/null -w "%{http_code}" http://localhost:4173 | grep -q "200\|302"; then
    echo "✅ Preview server is working"
else
    echo "❌ Preview server not working"
    kill $PREVIEW_PID 2>/dev/null || true
    exit 1
fi

kill $PREVIEW_PID 2>/dev/null || true
wait $PREVIEW_PID 2>/dev/null || true

echo "✅ Build process tests passed"

cd ..
rm -rf "$PROJECT_NAME"
```

### 6. Configuration Tests

#### Test: Configuration Validation
```bash
#!/bin/bash
# test-configuration.sh

echo "🧪 Testing Configuration..."

PROJECT_NAME="test-config-project"

# Create test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test 1: Validate configuration
webkit config validate
if [ $? -eq 0 ]; then
    echo "✅ Configuration validation successful"
else
    echo "❌ Configuration validation failed"
    exit 1
fi

# Test 2: Show configuration
webkit config show
if [ $? -eq 0 ]; then
    echo "✅ Configuration show command works"
else
    echo "❌ Configuration show command failed"
    exit 1
fi

# Test 3: Show specific configuration value
webkit config show siteConfig.name
if [ $? -eq 0 ]; then
    echo "✅ Specific configuration value retrieval works"
else
    echo "❌ Specific configuration value retrieval failed"
    exit 1
fi

# Test 4: Modify configuration file
cat > src/config.ts << 'EOF'
export const siteConfig = {
  name: "Test Configuration",
  description: "Testing configuration changes",
  url: "https://test-config.com"
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true
  }
}
EOF

# Test 5: Validate modified configuration
webkit config validate
if [ $? -eq 0 ]; then
    echo "✅ Modified configuration validation successful"
else
    echo "❌ Modified configuration validation failed"
    exit 1
fi

# Test 6: Check TypeScript compilation
npx tsc --noEmit
if [ $? -eq 0 ]; then
    echo "✅ TypeScript compilation successful"
else
    echo "❌ TypeScript compilation failed"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Configuration tests passed"
```

### 7. End-to-End Workflow Tests

#### Test: Complete Website Creation
```bash
#!/bin/bash
# test-complete-workflow.sh

echo "🧪 Testing Complete Website Creation Workflow..."

PROJECT_NAME="complete-test-website"

# Clean up
rm -rf "$PROJECT_NAME"

# Test 1: Create comprehensive project
webkit init "$PROJECT_NAME" --template base --theme corporate --port 3003 --non-interactive
cd "$PROJECT_NAME"

# Test 2: Add all major components
COMPONENTS=(
    "navigation" "hero" "footer" "button" "card" "form"
    "modal" "contact-form" "testimonials" "case-studies"
    "blog" "pricing" "faq" "team" "gallery"
)

for component in "${COMPONENTS[@]}"; do
    webkit component add "$component" --non-interactive
    if [ $? -eq 0 ]; then
        echo "✅ Added $component"
    else
        echo "❌ Failed to add $component"
        exit 1
    fi
done

# Test 3: Create comprehensive page structure
PAGES=(
    "about" "contact" "services" "portfolio" "blog"
    "faq" "team" "pricing" "privacy" "terms"
)

for page in "${PAGES[@]}"; do
    webkit page create "$page" --non-interactive
    if [ $? -eq 0 ]; then
        echo "✅ Created $page page"
    else
        echo "❌ Failed to create $page page"
        exit 1
    fi
done

# Test 4: Create dynamic routes
webkit page create blog/[slug] --dynamic --non-interactive
webkit page create portfolio/[id] --dynamic --non-interactive

# Test 5: Build the complete project
webkit build
if [ $? -eq 0 ]; then
    echo "✅ Complete project build successful"
else
    echo "❌ Complete project build failed"
    exit 1
fi

# Test 6: Test development server briefly
webkit dev --port 3003 &
DEV_PID=$!
sleep 5

# Test main pages
MAIN_PAGES=("/" "/about" "/contact" "/services" "/portfolio")
for page in "${MAIN_PAGES[@]}"; do
    if curl -s -o /dev/null -w "%{http_code}" "http://localhost:3003$page" | grep -q "200\|302"; then
        echo "✅ Page $page accessible"
    else
        echo "❌ Page $page not accessible"
        kill $DEV_PID 2>/dev/null || true
        exit 1
    fi
done

# Test 7: Run health check
webkit health check
if [ $? -eq 0 ]; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed"
    kill $DEV_PID 2>/dev/null || true
    exit 1
fi

# Stop development server
kill $DEV_PID 2>/dev/null || true
wait $DEV_PID 2>/dev/null || true

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Complete website creation workflow tests passed"
```

### 8. Performance Tests

#### Test: CLI Command Performance
```bash
#!/bin/bash
# test-performance.sh

echo "🧪 Testing CLI Command Performance..."

PROJECT_NAME="perf-test-project"

# Create test project
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test 1: Measure project creation time
echo "📊 Measuring project creation performance..."
time webkit init perf-test-2 --template base --non-interactive

# Test 2: Measure component addition time
echo "📊 Measuring component addition performance..."
time webkit component add navigation hero footer button card --non-interactive

# Test 3: Measure page creation time
echo "📊 Measuring page creation performance..."
time webkit page create about contact services --non-interactive

# Test 4: Measure build time
echo "📊 Measuring build performance..."
time webkit build

# Test 5: Measure development server startup time
echo "📊 Measuring development server startup..."
time webkit dev --port 3004 &
DEV_PID=$!
sleep 3
kill $DEV_PID 2>/dev/null || true
wait $DEV_PID 2>/dev/null || true

cd ..
rm -rf "$PROJECT_NAME"
rm -rf "perf-test-2"
echo "✅ Performance tests completed"
```

### 9. Cross-Platform Tests

#### Test: Multi-Platform Compatibility
```bash
#!/bin/bash
# test-cross-platform.sh

echo "🧪 Testing Cross-Platform Compatibility..."

# Test 1: Check OS detection
OS="$(uname -s)"
case "$OS" in
  Linux*)     MACHINE="Linux" ;;
  Darwin*)    MACHINE="Mac" ;;
  CYGWIN*)    MACHINE="Cygwin" ;;
  MINGW*)     MACHINE="MinGw" ;;
  MSYS_NT*)   MACHINE="Git" ;;
  *)          MACHINE="UNKNOWN:$OS" ;;
esac

echo "🖥️  Detected platform: $MACHINE"

# Test 2: Check Node.js compatibility
NODE_VERSION=$(node --version)
echo "📦 Node.js version: $NODE_VERSION"

# Test 3: Check package manager compatibility
if command -v bun &> /dev/null; then
    echo "✅ Bun package manager available"
    BUN_VERSION=$(bun --version)
    echo "   Version: $BUN_VERSION"
fi

if command -v npm &> /dev/null; then
    echo "✅ npm package manager available"
    NPM_VERSION=$(npm --version)
    echo "   Version: $NPM_VERSION"
fi

# Test 4: Check file path handling
PROJECT_NAME="cross-platform-test"
webkit init "$PROJECT_NAME" --template base --non-interactive
cd "$PROJECT_NAME"

# Test absolute and relative paths
webkit component add navigation --non-interactive
webkit page create about --non-interactive

# Test build with different path formats
webkit build
if [ $? -eq 0 ]; then
    echo "✅ Cross-platform path handling successful"
else
    echo "❌ Cross-platform path handling failed"
    exit 1
fi

cd ..
rm -rf "$PROJECT_NAME"
echo "✅ Cross-platform compatibility tests passed"
```

### 10. Error Handling Tests

#### Test: Error Scenarios
```bash
#!/bin/bash
# test-error-handling.sh

echo "🧪 Testing Error Handling..."

# Test 1: Invalid project name
webkit init "invalid/project/name" --non-interactive 2>&1 | grep -q "error\|Error\|invalid" && echo "✅ Invalid project name error handled" || echo "❌ Invalid project name error not handled"

# Test 2: Non-existent template
webkit init error-test --template non-existent-template --non-interactive 2>&1 | grep -q "error\|Error\|not found" && echo "✅ Non-existent template error handled" || echo "❌ Non-existent template error not handled"

# Test 3: Invalid component
webkit init error-test --template base --non-interactive
cd error-test

webkit component add non-existent-component --non-interactive 2>&1 | grep -q "error\|Error\|not found" && echo "✅ Invalid component error handled" || echo "❌ Invalid component error not handled"

# Test 4: Invalid port
webkit dev --port 99999 2>&1 | grep -q "error\|Error\|invalid" && echo "✅ Invalid port error handled" || echo "❌ Invalid port error not handled"

# Test 5: Configuration validation with invalid JSON
echo '{"invalid": json}' > webkit.config.json
webkit config validate 2>&1 | grep -q "error\|Error\|invalid" && echo "✅ Invalid configuration error handled" || echo "❌ Invalid configuration error not handled"

cd ..
rm -rf error-test
echo "✅ Error handling tests completed"
```

## Running All Tests

### Comprehensive Test Suite
```bash
#!/bin/bash
# run-all-tests.sh

echo "🧪 Running Comprehensive WebKit CLI Test Suite..."

# Create test results directory
mkdir -p test-results

# Run all test scripts
TEST_SCRIPTS=(
    "test-installation.sh"
    "test-source-installation.sh"
    "test-project-init.sh"
    "test-project-with-theme.sh"
    "test-component-addition.sh"
    "test-component-management.sh"
    "test-page-creation.sh"
    "test-dev-server.sh"
    "test-build-process.sh"
    "test-configuration.sh"
    "test-complete-workflow.sh"
    "test-performance.sh"
    "test-cross-platform.sh"
    "test-error-handling.sh"
)

PASSED=0
FAILED=0

for script in "${TEST_SCRIPTS[@]}"; do
    echo "🔬 Running $script..."
    if ./"$script" 2>&1 | tee "test-results/$script.log"; then
        echo "✅ $script PASSED"
        ((PASSED++))
    else
        echo "❌ $script FAILED"
        ((FAILED++))
    fi
    echo "---"
done

# Generate test report
cat > test-results/report.md << EOF
# WebKit CLI Test Report

## Summary
- **Total Tests**: ${#TEST_SCRIPTS[@]}
- **Passed**: $PASSED
- **Failed**: $FAILED
- **Success Rate**: $(( PASSED * 100 / ${#TEST_SCRIPTS[@]} ))%

## Test Results
$(for script in "${TEST_SCRIPTS[@]}"; do
    if [ -f "test-results/$script.log" ]; then
        echo "- [$script](./$script.log)"
    fi
done)

## Generated at: $(date)
EOF

echo ""
echo "📊 Test Results Summary:"
echo "   Total Tests: ${#TEST_SCRIPTS[@]}"
echo "   Passed: $PASSED"
echo "   Failed: $FAILED"
echo "   Success Rate: $(( PASSED * 100 / ${#TEST_SCRIPTS[@]} ))%"
echo ""
echo "📝 Detailed logs available in: test-results/"
echo "📄 Test report generated: test-results/report.md"

if [ $FAILED -eq 0 ]; then
    echo "🎉 All tests passed!"
    exit 0
else
    echo "⚠️  $FAILED tests failed. Check logs for details."
    exit 1
fi
```

## Continuous Integration

### GitHub Actions Example
```yaml
# .github/workflows/cli-tests.yml
name: WebKit CLI Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest, windows-latest]
        node-version: [18.x, 20.x]

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: ${{ matrix.node-version }}

      - name: Install Bun
        uses: oven-sh/setup-bun@v1

      - name: Install dependencies
        run: bun install

      - name: Build CLI
        run: bun run build

      - name: Set up WebKit CLI alias
        run: echo "alias webkit=\"npx tsx $(pwd)/src/cli/index.ts\"" >> $GITHUB_ENV

      - name: Run installation tests
        run: bun test tests/integration/test-installation.spec.ts

      - name: Run project initialization tests
        run: bun test tests/integration/test-project-init.spec.ts

      - name: Run component management tests
        run: bun test tests/integration/test-component-addition.spec.ts

      - name: Run page creation tests
        run: bun test tests/integration/test-page-creation.spec.ts

      - name: Run build process tests
        run: bun test tests/integration/test-build-process.spec.ts

      - name: Run complete workflow tests
        run: bun test tests/integration/test-complete-workflow.spec.ts

      - name: Run performance tests
        run: node scripts/performance-test.js

      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: test-results-${{ matrix.os }}-${{ matrix.node-version }}
          path: test-results/
```

## Test Best Practices

### 1. Test Organization
- Group related tests together
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

### 2. Test Data Management
- Clean up test projects after each test
- Use non-interactive mode for automation
- Isolate test environments

### 3. Performance Considerations
- Use timeouts for long-running operations
- Parallelize independent tests when possible
- Monitor test execution times

### 4. Error Handling
- Test both success and failure scenarios
- Verify error messages are helpful
- Test recovery mechanisms

### 5. Documentation
- Document test requirements and setup
- Include troubleshooting steps
- Provide examples of expected outputs

This comprehensive testing guide ensures WebKit CLI functionality is thoroughly validated across all scenarios and platforms.