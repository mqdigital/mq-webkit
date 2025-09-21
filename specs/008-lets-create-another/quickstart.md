# Quick Start: Marketing Business Website CLI Testing

## Prerequisites

Before starting this testing process, ensure you have:

- **Node.js 18+** installed
- **Bun** package manager (recommended) or npm
- **Git** access to the WebKit CLI repository
- **Write permissions** in the test-websites directory
- **Internet connection** for package installation

## Quick Start Process

### 1. Environment Setup (5 minutes)

```bash
# Navigate to test-websites directory
cd test-websites

# Clean up any existing test projects
rm -rf marketing-website-test

# Verify WebKit CLI source is available
cd ../mq-webkit
ls -la src/cli/index.ts
```

### 2. Build CLI from Source (10 minutes)

```bash
# Navigate to WebKit CLI source
cd ../mq-webkit

# Install dependencies
bun install

# Build the CLI
bun run build

# Test CLI functionality
npx tsx src/cli/index.ts --help
```

### 3. Create Marketing Website (15 minutes)

```bash
# Navigate to test-websites
cd ../test-websites

# Create marketing website using CLI
npx tsx ../mq-webkit/src/cli/index.ts init marketing-website-test \
  --template marketing \
  --theme corporate \
  --port 3001 \
  --non-interactive

# Navigate to project
cd marketing-website-test

# Install project dependencies
bun install
```

### 4. Add Essential Marketing Components (20 minutes)

```bash
# Add contact form
npx tsx ../mq-webkit/src/cli/index.ts component add contact-form \
  --non-interactive

# Add testimonials
npx tsx ../mq-webkit/src/cli/index.ts component add testimonials \
  --non-interactive

# Add services section
npx tsx ../mq-webkit/src/cli/index.ts component add services \
  --non-interactive

# Add portfolio showcase
npx tsx ../mq-webkit/src/cli/index.ts component add portfolio \
  --non-interactive

# Add newsletter signup
npx tsx ../mq-webkit/src/cli/index.ts component add newsletter-signup \
  --non-interactive
```

### 5. Create Marketing Pages (15 minutes)

```bash
# Create about page
npx tsx ../mq-webkit/src/cli/index.ts page create about \
  --title "About Us" \
  --description "Learn about our marketing services" \
  --components hero,content,testimonials,contact-form \
  --non-interactive

# Create services page
npx tsx ../mq-webkit/src/cli/index.ts page create services \
  --title "Our Services" \
  --description "Professional marketing services" \
  --components hero,services,testimonials,call-to-action \
  --non-interactive

# Create portfolio page
npx tsx ../mq-webkit/src/cli/index.ts page create portfolio \
  --title "Our Work" \
  --description "View our portfolio and case studies" \
  --components hero,portfolio,testimonials,contact-form \
  --non-interactive

# Create contact page
npx tsx ../mq-webkit/src/cli/index.ts page create contact \
  --title "Contact Us" \
  --description "Get in touch with our team" \
  --components hero,content,contact-form,testimonials \
  --non-interactive
```

### 6. Configure and Test (10 minutes)

```bash
# View current configuration
npx tsx ../mq-webkit/src/cli/index.ts config show

# Set marketing-specific configurations
npx tsx ../mq-webkit/src/cli/index.ts config set site.title "Marketing Business Website"
npx tsx ../mq-webkit/src/cli/index.ts config set site.description "Professional marketing services"

# Test the website
npx tsx ../mq-webkit/src/cli/index.ts dev &
sleep 5
curl http://localhost:3001
```

### 7. Build and Validate (5 minutes)

```bash
# Build the website for production
npx tsx ../mq-webkit/src/cli/index.ts build

# Verify build output
ls -la dist/

# Test built website (if static server available)
bunx --bun serve dist/ --port 3002 &
sleep 3
curl http://localhost:3002
```

## Key Test Scenarios

### Scenario 1: Basic CLI Functionality
- **Goal**: Verify core CLI commands work
- **Steps**: Init, add components, create pages
- **Expected**: All commands execute without errors

### Scenario 2: Marketing Feature Coverage
- **Goal**: Test all essential marketing components
- **Steps**: Add all marketing-specific components
- **Expected**: All components install and function correctly

### Scenario 3: Website Generation
- **Goal**: Verify complete website generation
- **Steps**: Build and test the full website
- **Expected**: Professional marketing website created

### Scenario 4: Enhancement Identification
- **Goal**: Identify CLI improvement opportunities
- **Steps**: Use all CLI features and note issues
- **Expected**: Comprehensive enhancement list created

## Expected Results

### Successful Outcome
- ✅ Complete marketing website created using only CLI commands
- ✅ All essential marketing components added and functional
- ✅ Professional website with proper styling and responsiveness
- ✅ No manual coding required
- ✅ Enhancement opportunities documented

### Common Issues to Watch For
- ❌ CLI command failures or timeouts
- ❌ Missing marketing components in registry
- ❌ Component conflicts or compatibility issues
- ❌ Build or deployment failures
- ❌ Styling or layout issues

## Enhancement Documentation

As you test, document any enhancements using this template:

```markdown
### Enhancement: [Descriptive Title]
**Category**: [feature/bugfix/performance/usability]
**Priority**: [low/medium/high/critical]
**Current Issue**: [Description of current limitation]
**Suggested Solution**: [Proposed improvement]
**Impact**: [How this would improve user experience]
```

## Troubleshooting

### Common Issues

**CLI Not Found**
```bash
# Verify CLI is built
cd ../mq-webkit && bun run build

# Test CLI directly
npx tsx src/cli/index.ts --help
```

**Component Installation Fails**
```bash
# List available components
npx tsx ../mq-webkit/src/cli/index.ts component list

# Check component registry
ls -la .webkit/component-registry.json
```

**Build Fails**
```bash
# Check dependencies
bun install

# Clear cache
rm -rf .svelte-kit
rm -rf node_modules/.cache
```

**Port Already in Use**
```bash
# Kill processes on port
lsof -ti:3001 | xargs kill -9

# Use different port
npx tsx ../mq-webkit/src/cli/index.ts dev --port 3002
```

## Next Steps

After completing this quick start:

1. **Document Results**: Create a comprehensive test report
2. **Identify Enhancements**: List all CLI improvement opportunities
3. **Test Edge Cases**: Explore error handling and edge cases
4. **Performance Testing**: Measure CLI performance metrics
5. **Create Documentation**: Document the complete process for others

This quick start provides the foundation for comprehensive CLI testing and enhancement identification.