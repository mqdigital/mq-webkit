# Quickstart Guide: CLI Enhancement with Non-Interactive Options and Page Builder

## Prerequisites

- Node.js 16+ installed
- Existing WebKit CLI installation
- Basic familiarity with command-line interfaces

## Installation

### 1. Install Enhanced CLI
```bash
npm install -g @webkit/cli@latest
# OR
bun install -g @webkit/cli@latest
```

### 2. Verify Installation
```bash
webkit --version
# Should show version with enhancement features
```

## Test Scenarios

### Scenario 1: Non-Interactive Component Installation

**Goal**: Install components without prompts

**Steps**:
1. Create a new project
```bash
webkit init my-test-project --template base --non-interactive
```

2. Install components non-interactively
```bash
webkit component add header --non-interactive
webkit component add footer --non-interactive
webkit component add hero --non-interactive
```

3. Verify installation
```bash
cat webkit.config.json
# Should show installed components
```

### Scenario 2: Page Builder Interactive Mode

**Goal**: Create a page by selecting components interactively

**Steps**:
1. Navigate to project directory
```bash
cd my-test-project
```

2. Start page builder
```bash
webkit page create about
```

3. Interactive flow:
```
? Which component would you like to add first?
❯ Hero Section
  Card Component
  Navigation Menu
  Footer Component
  [Exit Page Builder]

? Configure Hero Section:
? Title: About Our Company
? Subtitle: We make amazing things
? Content: Learn more about our story...
```

4. Continue adding components until selecting "[Exit Page Builder]"

### Scenario 3: Page Builder Non-Interactive Mode

**Goal**: Create a page with pre-defined components

**Steps**:
1. Create page non-interactively
```bash
webkit page create services --components=hero,cards,testimonials,footer --non-interactive
```

2. Verify page structure
```bash
ls -la src/routes/services/
# Should see page components
```

### Scenario 4: Destructive Operation Warning

**Goal**: Test warning when overwriting existing page

**Steps**:
1. Create initial page
```bash
webkit page create contact --components=hero,form --non-interactive
```

2. Attempt to overwrite existing page
```bash
webkit page create contact --components=hero,form,faq --non-interactive
# Should show warning and ask for confirmation
```

### Scenario 5: Component Ordering Test

**Goal**: Verify components maintain correct order

**Steps**:
1. Create page with specific order
```bash
webkit page create home --components=header,hero,cards,testimonials,footer --non-interactive
```

2. Check component order in generated page
```bash
cat src/routes/home/+page.svelte
# Should show components in correct order
```

## Integration Tests

### Test 1: Backward Compatibility
```bash
# Test that old interactive commands still work
webkit component add
webkit module add blog
webkit template apply custom-theme
```

### Test 2: Parameter Validation
```bash
# Test invalid parameters
webkit page create --non-interactive  # Missing page name
webkit page create invalid@name --non-interactive  # Invalid characters
webkit page create test --components=nonexistent --non-interactive  # Invalid component
```

### Test 3: Error Handling
```bash
# Test error messages
webkit page create existing-page --non-interactive  # Should warn about overwriting
webkit page create new-page --components= --non-interactive  # Empty components
```

### Test 4: Mixed Interactive/Non-Interactive
```bash
# Test mixed usage
webkit component add header --non-interactive
webkit component add footer  # Interactive mode
webkit page create mixed --components=hero --non-interactive  # Then add more interactively
```

## Success Criteria

### ✅ Non-Interactive Mode
- All CLI commands accept `--non-interactive` flag
- Parameters can be passed via command line
- Clear error messages for missing/invalid parameters
- No readline stream crashes

### ✅ Page Builder
- Creates pages with ordered components
- Both interactive and non-interactive modes work
- Warns before overwriting existing content
- Maintains component order as specified

### ✅ Integration
- Backward compatibility maintained
- Existing workflows continue to work
- New features integrate seamlessly
- Documentation and examples provided

## Troubleshooting

### Common Issues

**Issue**: Command still prompts in non-interactive mode
**Solution**: Ensure all required parameters are provided via command line

**Issue**: "Page already exists" error
**Solution**: Use `--force` flag or respond to overwrite confirmation

**Issue**: Components not in expected order
**Solution**: Verify component names in `--components` parameter

**Issue**: Readline stream errors
**Solution**: Use `--non-interactive` mode to avoid prompt issues

### Getting Help

```bash
webkit --help                    # General help
webkit page --help               # Page builder help
webkit component --help          # Component help
webkit --version                 # Version information
```

## Next Steps

After verifying these test scenarios:

1. **Integration Testing**: Run comprehensive integration tests
2. **Performance Testing**: Verify CLI response times
3. **Documentation**: Update user documentation
4. **Deployment**: Release enhanced CLI version
5. **Feedback**: Collect user feedback and iterate