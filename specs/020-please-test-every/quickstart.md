# Quickstart: Comprehensive CLI Testing

## Overview
This quickstart guide provides step-by-step instructions for testing every component of the WebKit CLI to ensure 100% production readiness.

## Prerequisites
- Node.js 24+ installed
- WebKit CLI installed globally or locally
- Git repository access (for templates/modules)
- Sufficient disk space for test projects
- Write permissions in test directories

## Testing Environment Setup

### 1. Prepare Test Environment
```bash
# Create test directory
mkdir -p /tmp/webkit-cli-test
cd /tmp/webkit-cli-test

# Verify CLI installation
webkit --version
```

### 2. Environment Verification
```bash
# Check Node.js version
node --version

# Check npm version
npm --version

# Verify CLI commands are available
webkit --help
```

## Test Execution Scenarios

### Scenario 1: Basic CLI Functionality Test
**Objective**: Verify core CLI commands are accessible and respond correctly

```bash
# Test CLI help and version
webkit --help
webkit --version

# Test command help for all major commands
webkit init --help
webkit template --help
webkit module --help
webkit page --help
```

**Expected Results**:
- All help commands display usage information
- No errors or crashes
- Version information is displayed

### Scenario 2: Template Listing Test
**Objective**: Verify template management functionality

```bash
# List available templates
webkit template list

# Get template information
webkit template info base
webkit template info cms
webkit template info modern
```

**Expected Results**:
- All templates are listed with names and descriptions
- Template information displays correctly
- No errors during template operations

### Scenario 3: Project Creation Test
**Objective**: Test project creation with all available templates

#### Test 3.1: Base Template
```bash
# Create project with base template
webkit init test-base-project --template base

# Verify project structure
cd test-base-project
ls -la

# Check if dependencies were installed
cat package.json

# Test build process
npm run build

# Test development server (background)
npm run dev &
sleep 5
curl http://localhost:3000
kill %1
```

#### Test 3.2: CMS Template
```bash
# Create project with CMS template
webkit init test-cms-project --template cms

# Verify project structure
cd test-cms-project
ls -la

# Test build process
npm run build
```

#### Test 3.3: Modern Template
```bash
# Create project with modern template
webkit init test-modern-project --template modern

# Verify project structure
cd test-modern-project
ls -la

# Test build process
npm run build
```

**Expected Results**:
- Projects are created successfully
- All template files are present
- Dependencies are installed correctly
- Build process completes without errors
- Development server starts successfully

### Scenario 4: Module Installation Test
**Objective**: Test module installation and functionality

#### Test 4.1: Blog Module Installation
```bash
# Navigate to a test project
cd test-base-project

# Install blog module
echo "Y" | webkit module install blog

# Verify blog module files
find src -name "*blog*" -type f

# Check if dependencies were added
cat package.json | grep blog

# Test build with blog module
npm run build
```

#### Test 4.2: Multiple Module Installation
```bash
# Install additional modules
echo "Y" | webkit module install contact
echo "Y" | webkit module install projects

# Verify all modules work together
npm run build
```

**Expected Results**:
- Modules install successfully
- Module files are created in correct locations
- Dependencies are added to package.json
- Navigation is updated with new routes
- Build process works with all modules

### Scenario 5: Page Creation Test
**Objective**: Test page creation functionality

#### Test 5.1: Basic Page Creation
```bash
# Create basic pages
webkit page create about --title "About Us" --description "About our company"
webkit page create services --title "Services" --description "Our services"
webkit page create contact --title "Contact" --description "Contact us"

# Verify page files exist
ls src/routes/about/
ls src/routes/services/
ls src/routes/contact/

# Check page content
cat src/routes/about/+page.svelte
```

#### Test 5.2: Page with Components
```bash
# Create page with components (if supported)
webkit page create portfolio --title "Portfolio" --description "Our work" --components "gallery,testimonials"

# Test build with custom pages
npm run build
```

**Expected Results**:
- Pages are created with correct structure
- Titles and descriptions are properly set
- Pages are accessible via routing
- Build process includes all pages

### Scenario 6: Build Process Test
**Objective**: Comprehensive build testing

#### Test 6.1: Development Build
```bash
# Test development build
npm run dev

# Verify server starts
# Access http://localhost:3000
# Check all pages work
# Check all modules work
```

#### Test 6.2: Production Build
```bash
# Test production build
npm run build

# Verify build output
ls -la .svelte-kit/

# Test build preview
npm run preview
```

**Expected Results**:
- Development server starts without errors
- All pages and modules are accessible
- Production build completes successfully
- Build artifacts are generated correctly
- Preview server works with production build

### Scenario 7: Error Handling Test
**Objective**: Test CLI error handling

```bash
# Test invalid commands
webkit invalid-command

# Test invalid template
webkit init test-invalid --template nonexistent

# Test invalid module
webkit module install nonexistent

# Test project creation in existing directory
webkit init existing-project --template base
```

**Expected Results**:
- Clear error messages for invalid inputs
- Graceful handling of errors
- No crashes or uncaught exceptions
- Helpful error guidance

### Scenario 8: Cross-Template Compatibility Test
**Objective**: Test all combinations of templates and modules

```bash
# Test each template with each module
for template in base cms modern; do
  for module in blog contact projects; do
    webkit init test-${template}-${module} --template ${template}
    cd test-${template}-${module}
    echo "Y" | webkit module install ${module}
    npm run build
    cd ..
  done
done
```

**Expected Results**:
- All template-module combinations work
- No conflicts between templates and modules
- Consistent behavior across combinations

## Validation Checklist

### ✅ Core CLI Functionality
- [ ] CLI responds to help commands
- [ ] CLI version information available
- [ ] All command help functions work

### ✅ Template Management
- [ ] Template listing works
- [ ] Template information displays
- [ ] All templates are accessible

### ✅ Project Creation
- [ ] Base template projects created successfully
- [ ] CMS template projects created successfully
- [ ] Modern template projects created successfully
- [ ] Dependencies installed correctly
- [ ] Project structure is correct

### ✅ Module Installation
- [ ] Blog module installs and works
- [ ] Contact module installs and works
- [ ] Projects module installs and works
- [ ] Multiple modules work together
- [ ] Module dependencies are resolved

### ✅ Page Creation
- [ ] Basic pages created successfully
- [ ] Page titles and descriptions set correctly
- [ ] Pages accessible via routing
- [ ] Pages integrate with templates

### ✅ Build Process
- [ ] Development server starts successfully
- [ ] Production build completes successfully
- [ ] Build artifacts generated correctly
- [ ] Preview server works with production build

### ✅ Error Handling
- [ ] Invalid commands handled gracefully
- [ ] Invalid templates/modules handled
- [ ] Clear error messages provided
- [ ] No crashes or uncaught exceptions

### ✅ Cross-Compatibility
- [ ] All template-module combinations work
- [ ] No conflicts between components
- [ ] Consistent behavior across combinations

## Test Results Documentation

### Creating Test Results Report
```bash
# Create comprehensive test report
echo "WebKit CLI Test Results" > test-report.md
echo "=========================" >> test-report.md
echo "Test Date: $(date)" >> test-report.md
echo "Environment: Node.js $(node --version)" >> test-report.md
echo "" >> test-report.md

# Add test results for each scenario
echo "## Core CLI Functionality" >> test-report.md
echo "- [ ] CLI responds to help commands" >> test-report.md
echo "- [ ] CLI version information available" >> test-report.md
echo "" >> test-report.md

# Add more sections as needed
```

### Expected Final State
After completing all test scenarios:
- ✅ All CLI commands work as documented
- ✅ All templates create functional projects
- ✅ All modules install and work correctly
- ✅ All page creation functions work
- ✅ Build process works for all combinations
- ✅ Error handling is robust and helpful
- ✅ Cross-compatibility between all components
- ✅ Production-ready projects can be created

## Troubleshooting

### Common Issues
1. **Permission Errors**: Ensure write permissions in test directories
2. **Network Issues**: Check internet connection for template/module downloads
3. **Node.js Version**: Verify compatible Node.js version
4. **Dependency Conflicts**: Clear npm cache if needed
5. **Port Conflicts**: Ensure port 3000 is available for dev server

### Getting Help
- Check CLI documentation: `webkit --help`
- Review error messages for guidance
- Verify system requirements
- Check file permissions and disk space

## Next Steps
After completing all tests:
1. Document any issues found
2. Apply necessary fixes
3. Re-test failed scenarios
4. Generate final test report
5. Verify production readiness