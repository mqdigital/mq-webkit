# WebKit CLI Implementation Validation - Quickstart Guide

This quickstart guide provides step-by-step instructions to validate that the WebKit CLI implementation works as intended and as described in the documentation.

## Prerequisites

### Before You Begin
- Node.js installed (version 18+)
- WebKit CLI installed or accessible in development environment
- Clean test environment
- Write access to create test projects

### Required Tools
- Package manager (npm, bun, or yarn)
- Terminal/command line access
- Text editor (for reviewing generated files)

## Validation Test Steps

### Step 1: Environment Setup
```bash
# Navigate to your WebKit project directory
cd /path/to/webkit-project

# Create test directory
mkdir -p test-websites
cd test-websites

# Verify CLI is available
webkit --version
```

**Expected Output**: WebKit CLI version information should display without errors

### Step 2: Template Listing Validation
```bash
# Test template listing command
webkit template list
```

**Expected Output**:
```
📋 Available templates:

  📁 39f55975-9cd7-465e-bf45-641782ee19ab
     Base WebKit Project
     A basic WebKit project with SvelteKit, Daisy UI, and Tailwind CSS

  📁 087a0689-9a81-4a7e-b26c-c20217f97e43
     CMS WebKit Project
     A WebKit project with Payload CMS integration

  📁 e4f8a7b2-9c1d-4e5f-8a9b-0c1d2e3f4a5b
     Modern WebKit Project
     A modern, feature-rich WebKit project with advanced components and layouts

Usage:
  webkit init my-project --template <template-name>
  webkit template info <template-name>
```

**Success Criteria**:
- ✅ Templates display with both names and IDs
- ✅ No errors or exceptions
- ✅ At least 3 templates shown (base, cms, modern)
- ✅ Clear usage instructions provided

### Step 3: Basic Project Creation Test
```bash
# Create basic test project
webkit init test-validation-site --template base
```

**Expected Output**:
```
🚀 Initializing WebKit project...
📁 Project: test-validation-site
📋 Template: base
📍 Target: /path/to/test-websites/test-validation-site
✅ Project created successfully
📦 Dependencies installed
🎨 Theme configured
🚀 Ready to develop!
```

**Success Criteria**:
- ✅ Project created without "Incompatible dependency" errors
- ✅ Project directory created successfully
- ✅ All template files installed correctly
- ✅ Success message (not misleading success logs)

### Step 4: Bootstrap Command Validation
```bash
# Test bootstrap command in non-interactive mode
webkit bootstrap test-bootstrap-site --template base --non-interactive
```

**Expected Output**:
```
🚀 Bootstrapping WebKit project...
📁 Project: test-bootstrap-site
📋 Template: base
🎨 Theme: light
✅ Project bootstrapped successfully
📦 Dependencies configured
🚀 Ready to develop!
```

**Success Criteria**:
- ✅ No "options is not defined" errors
- ✅ Non-interactive mode works correctly
- ✅ Project created successfully
- ✅ Clear success messaging

### Step 5: Template Name Resolution Test
```bash
# Test template name resolution with different templates
webkit init test-cms-site --template cms
webkit init test-modern-site --template modern
```

**Expected Output**: Both commands should work successfully with their respective templates

**Success Criteria**:
- ✅ Template names resolve to correct UUIDs
- ✅ Projects created with appropriate templates
- ✅ No template resolution errors

### Step 6: Package Manager Options Test
```bash
# Test different package managers
webkit init test-npm-site --template base --package-manager npm
webkit init test-bun-site --template base --package-manager bun
webkit init test-yarn-site --template base --package-manager yarn
```

**Success Criteria**:
- ✅ All package managers work correctly
- ✅ Projects created with specified package managers
- ✅ No dependency conflicts
- ✅ Correct lock files generated

### Step 7: Blog Module Installation Test
```bash
# Navigate to one of the created projects
cd test-validation-site

# Install blog module (this command may vary based on actual CLI implementation)
webkit module install blog
# OR
webkit add module blog
# OR Check actual CLI documentation for module installation
```

**Expected Output**: Blog module should install successfully without errors

**Success Criteria**:
- ✅ Blog module installed correctly
- ✅ Module dependencies resolved
- ✅ Configuration files updated
- ✅ No installation errors

### Step 8: Multi-Page Creation Test
```bash
# Create three basic pages (commands may vary based on CLI implementation)
webkit page create home --title "Home Page"
webkit page create about --title "About Us"
webkit page create contact --title "Contact"

# Alternative page creation approaches (if above doesn't work):
# Manually create pages in the src/routes directory
# Or use the actual page creation commands documented for the CLI
```

**Success Criteria**:
- ✅ Three pages created successfully
- ✅ Pages properly configured
- ✅ Navigation updated (if applicable)
- ✅ No page creation errors

### Step 9: Build and Runtime Validation
```bash
# Test build process
npm run build
# OR bun run build
# OR yarn build

# Test development server
npm run dev
# OR bun run dev
# OR yarn dev
```

**Success Criteria**:
- ✅ Project builds without errors
- ✅ Development server starts successfully
- ✅ All pages accessible in browser
- ✅ Blog functionality working (if installed)

## Error Handling Validation

### Test Error Cases

#### Invalid Template Name
```bash
webkit init test-invalid --template nonexistent
```

**Expected Output**:
```
❌ Template not found: nonexistent
📋 Available templates:
   • base - Base WebKit Project
   • cms - CMS WebKit Project
   • modern - Modern WebKit Project
💡 Try: webkit init my-project --template base
```

#### Invalid Project Name
```bash
webkit init "" --template base
```

**Expected Output**:
```
❌ Invalid project name: ""
🔧 Project names must:
   • Be at least 1 character long
   • Contain only letters, numbers, hyphens, and underscores
💡 Try: webkit init my-project --template base
```

#### Permission Issues
```bash
# Try creating in a restricted directory (if applicable)
webkit init test-restricted --template base --dir /root/restricted
```

**Expected Output**: Clear permission error with helpful message

## Success Criteria Summary

### ✅ Overall Success Requirements
- [ ] All CLI commands execute without critical errors
- [ ] Projects created successfully in test-websites directory
- [ ] Template names work as documented (not just UUIDs)
- [ ] Bootstrap command works in non-interactive mode
- [ ] Blog module installs and configures correctly
- [ ] Multi-page websites created successfully
- [ ] All projects build and run without errors
- [ ] Error messages are clear and actionable
- [ ] Success messages only appear for actual successes

### ❌ Failure Indicators
- [ ] Any "Incompatible dependency" errors
- [ ] "options is not defined" errors
- [ ] Template names don't resolve correctly
- [ ] Projects not created or incomplete
- [ ] Missing or corrupted files
- [ ] Build or runtime failures
- [ ] Misleading success messages after failures

## Cleanup

After testing, clean up the test environment:
```bash
# Return to parent directory
cd ..

# Remove test projects
rm -rf test-*
cd ..
rmdir test-websites

# Or remove specific test projects
rm -rf test-websites/test-validation-site
rm -rf test-websites/test-bootstrap-site
rm -rf test-websites/test-cms-site
rm -rf test-websites/test-modern-site
rm -rf test-websites/test-npm-site
rm -rf test-websites/test-bun-site
rm -rf test-websites/test-yarn-site
```

## Troubleshooting

### Common Issues

#### CLI Commands Not Found
```bash
# Ensure CLI is properly installed
npm list -g @webkit/cli
# OR check if it's available locally
./node_modules/.bin/webkit --version
```

#### Permission Errors
```bash
# Check directory permissions
ls -la test-websites/
# Ensure write permissions
chmod u+w test-websites/
```

#### Dependency Issues
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Build Failures
```bash
# Check for missing dependencies
npm audit
# Update dependencies
npm update
```

## Getting Help

```bash
# Get help for commands
webkit init --help
webkit bootstrap --help
webkit template --help
webkit module --help

# Check CLI version
webkit --version

# List all commands
webkit --help
```

## Next Steps

Once all quickstart tests pass:
1. **Document any remaining issues** found during testing
2. **Create comprehensive test cases** based on successful validation
3. **Update documentation** if any behavior differs from expectations
4. **Consider additional edge cases** that should be tested
5. **Plan for regression testing** to ensure fixes remain working

---

**This quickstart guide serves as both a testing protocol and validation that the WebKit CLI implementation works as documented. Any deviations from expected behavior should be documented and addressed.**