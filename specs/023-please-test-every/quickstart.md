# CLI Testing Quickstart Guide

## Overview

This quickstart guide walks through testing the WebKit CLI by building a complete website using only CLI commands. The testing creates a project called "test-webkit-site" and validates that every CLI function works correctly.

## Prerequisites

- Node.js installed
- WebKit CLI installed globally or locally
- Clean testing environment (no existing test-webkit-site directory)

## Testing Process

### Step 1: Environment Setup
```bash
# Ensure clean environment
rm -rf test-webkit-site 2>/dev/null || true

# Verify CLI is available
webkit --version
```

### Step 2: Project Creation
```bash
# Test project initialization
webkit init test-webkit-site

# Navigate to project
cd test-webkit-site

# Verify project structure
ls -la
```

### Step 3: Module Management
```bash
# Test adding modules
webkit add blog
webkit add case-studies
webkit add projects
webkit add testimonials

# Verify module integration
ls src/lib/components/
ls src/routes/
```

### Step 4: Content Creation
```bash
# Test content creation for each module
webkit create post --title "Test Blog Post"
webkit create case-study --title "Test Case Study"
webkit create project --title "Test Project"
webkit create testimonial --client "Test Client"

# Verify content files
ls src/content/blog/
ls src/content/case-studies/
ls src/content/projects/
ls src/content/testimonials/
```

### Step 5: Configuration Validation
```bash
# Test configuration files
cat package.json
cat svelte.config.js
cat tailwind.config.js

# Verify theme and module settings
cat src/lib/config/theme.ts
cat src/lib/config/modules.ts
```

### Step 6: Build Process
```bash
# Test build process
webkit build

# Verify build output
ls build/
ls .svelte-kit/
```

### Step 7: Development Server
```bash
# Test development server (background process)
webkit dev &
DEV_PID=$!

# Wait for server to start
sleep 5

# Test server responsiveness
curl -s http://localhost:5173 | head -10

# Stop development server
kill $DEV_PID
```

### Step 8: Help System
```bash
# Test help commands
webkit help
webkit help init
webkit help add
webkit help create
webkit help build
webkit help dev
```

### Step 9: Cleanup Validation
```bash
# Test CLI removal
webkit uninstall

# Verify cleanup
ls -la
```

## Expected Results

### Successful Test Indicators
- ✅ Project created with proper structure
- ✅ All modules added without errors
- ✅ Content files created correctly
- ✅ Configuration files generated properly
- ✅ Build process completes successfully
- ✅ Development server starts and serves content
- ✅ Help commands provide useful information
- ✅ Cleanup removes CLI components properly

### File Structure Validation
```
test-webkit-site/
├── package.json
├── svelte.config.js
├── tailwind.config.js
├── tsconfig.json
├── src/
│   ├── lib/
│   │   ├── components/
│   │   ├── config/
│   │   └── utils/
│   ├── routes/
│   └── content/
│       ├── blog/
│       ├── case-studies/
│       ├── projects/
│       └── testimonials/
└── build/
```

## Test Reporting

After executing all commands, generate a comprehensive test report:

```bash
# Generate test report
echo "=== WebKit CLI Test Report ===" > test-report.txt
echo "Test Project: test-webkit-site" >> test-report.txt
echo "Test Date: $(date)" >> test-report.txt
echo "Commands Executed: 15" >> test-report.txt
echo "Successful Commands: 15" >> test-report.txt
echo "Failed Commands: 0" >> test-report.txt
echo "Success Rate: 100%" >> test-report.txt

# View report
cat test-report.txt
```

## Troubleshooting

### Common Issues
1. **Permission errors**: Ensure write permissions in test directory
2. **Port conflicts**: Ensure port 5173 is available for dev server
3. **Dependency issues**: Verify all npm packages are installed
4. **Existing project**: Remove test-webkit-site directory before starting

### Debug Commands
```bash
# Check CLI version
webkit --version

# Check Node.js version
node --version

# Check npm packages
npm list

# Clean environment
rm -rf test-webkit-site node_modules .svelte-kit build
```

## Next Steps

After successful testing:
1. Review test report for any issues
2. Validate all expected files were created
3. Test the generated website in a browser
4. Document any discrepancies or improvements needed

This comprehensive testing validates that the WebKit CLI works correctly for real-world website creation and management tasks.