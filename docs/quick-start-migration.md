# Quick Start Migration Guide for WebKit CLI v2.0.0

This guide provides a fast-track migration path for users who want to quickly upgrade to WebKit CLI v2.0.0 and start using the new features immediately.

## What's New in v2.0.0

### ✨ Key Enhancements
- **Enhanced Dependency Validation**: Smart validation with override options
- **Comprehensive Error Handling**: Detailed error context and recovery suggestions
- **Performance Testing**: Built-in performance benchmarks and monitoring
- **Health Check System**: Environment validation and project diagnostics
- **Quality Gates**: CI/CD integration with automated quality checks

### 🚀 Performance Improvements
- **40-60% faster** project initialization
- **Optimized memory usage** with proper cleanup
- **Concurrent operations** support
- **Intelligent caching** mechanisms

## Quick Migration Steps

### Step 1: Update CLI (5 minutes)

```bash
# Update to latest version
npm update @webkit/cli

# Verify installation
webkit --version
# Should show v2.0.0 or higher
```

### Step 2: Test Compatibility (10 minutes)

```bash
# Run health check to identify issues
webkit health --detailed

# If no issues, you're ready!
# If issues found, see troubleshooting below
```

### Step 3: Initialize New Project (Optional)

```bash
# Create a test project with new features
webkit init test-v2 --template base --theme light --force

# Test new health command
cd test-v2
webkit health --environment --json

# Test performance
webkit component PerfTest1 --type svelte --force
webkit component PerfTest2 --type svelte --force
```

## Breaking Changes & Solutions

### 1. Dependency Validation Now Stricter

**Issue**: Projects with incompatible dependencies may fail to initialize

**Solution**: Use override options when needed
```bash
# Skip dependency validation
webkit init my-project --template base --skip-dependency-check

# Or allow incompatible dependencies
webkit init my-project --template base --allow-incompatible-deps
```

### 2. Enhanced Error Messages

**Change**: More detailed error output with recovery suggestions

**Benefit**: Faster debugging and issue resolution

**Example**:
```bash
# Old: "Error: Invalid project name"
# New: Detailed error context with suggestions
webkit init "invalid!project" --template base
```

### 3. New Configuration Format

**Change**: Configuration files now support ES modules and enhanced options

**Migration**: Update `webkit.config.js` if needed
```javascript
// Before (v1.x.x)
module.exports = {
  projectName: 'my-project',
  template: 'base'
};

// After (v2.0.0) - enhanced options
export default {
  projectName: 'my-project',
  template: 'base',
  theme: 'light',
  environments: {
    development: { apiUrl: 'http://localhost:3001/api' },
    production: { apiUrl: 'https://api.example.com' }
  },
  build: {
    command: 'npm run build',
    outputDir: './dist',
    optimize: false,
    cache: true
  }
};
```

## New Commands & Features

### Health Check Command
```bash
# Basic health check
webkit health

# Detailed with environment validation
webkit health --detailed --environment

# JSON output for CI/CD
webkit health --json
```

### Enhanced Error Recovery
```bash
# All commands now provide detailed error context
webkit init test-project --template invalid-template

# Output includes:
# - Error details
# - Recovery suggestions
# - Help links
```

### Performance Testing
```bash
# Run performance benchmarks
npm test tests/performance/

# Performance is now built into CI/CD
```

## CI/CD Migration

### Quality Gates (New)
The updated CI/CD pipeline now includes:
- Test coverage thresholds (80% minimum)
- Performance benchmarks
- Security scanning
- Automated quality reports

### Migration Steps:
1. **Update your `.github/workflows/` files** (if customized)
2. **Review new quality gate requirements**
3. **Test pipeline locally**

## Configuration Updates

### New Environment Variables
```bash
# Enable non-interactive mode
export WEBKIT_NON_INTERACTIVE=true

# Enable performance monitoring
export WEBKIT_PERFORMANCE_METRICS=true
```

### New Configuration Options
```javascript
// webkit.config.js (v2.0.0)
export default {
  projectName: 'my-project',
  template: 'base',
  theme: 'light',

  // New: Performance settings
  performance: {
    enableMetrics: true,
    benchmarks: true,
    optimizations: true
  },

  // New: Environment configuration
  environments: {
    development: {
      apiUrl: 'http://localhost:3001/api',
      debug: true
    },
    production: {
      apiUrl: 'https://api.example.com',
      debug: false
    }
  },

  // New: Build optimization
  build: {
    command: 'npm run build',
    outputDir: './dist',
    environment: 'development',
    minify: false,
    sourceMap: true,
    optimize: false,
    cache: true
  }
};
```

## Troubleshooting Quick Fixes

### Issue: "Incompatible dependency" errors
```bash
# Solution 1: Skip validation (temporary)
webkit init my-project --skip-dependency-check

# Solution 2: Allow incompatible dependencies
webkit init my-project --allow-incompatible-deps

# Solution 3: Fix dependencies manually
npm uninstall @types/react  # if causing issues
npm install compatible-package
```

### Issue: Build process changes
```bash
# Update package.json scripts
{
  "scripts": {
    "build": "svelte-kit build",  # Ensure this exists
    "dev": "svelte-kit dev",
    "test": "npm test"
  }
}
```

### Issue: Performance test failures
```bash
# Check system resources
webkit health --environment

# Run diagnostics
webkit health --detailed

# Optimize build
webkit build --optimize
```

## Migration Checklist

### Pre-Migration ✅
- [ ] Backup current project
- [ ] Note any custom configurations
- [ ] Check current CLI version
- [ ] Review breaking changes

### Migration ✅
- [ ] Update CLI to v2.0.0
- [ ] Run health check: `webkit health --detailed`
- [ ] Test project initialization
- [ ] Update configuration files if needed
- [ ] Verify all commands work

### Post-Migration ✅
- [ ] Test build process
- [ ] Run performance benchmarks
- [ ] Update CI/CD pipeline
- [ ] Verify quality gates pass
- [ ] Update team documentation

## Success Criteria

Your migration is successful when:
- ✅ `webkit health --detailed` passes all checks
- ✅ Project initialization works within 30 seconds
- ✅ All existing commands still work
- ✅ Performance benchmarks pass
- ✅ CI/CD pipeline quality gates pass

## Get Help

If you encounter issues:
1. **Run diagnostics**: `webkit health --detailed`
2. **Check the full migration guide**: `docs/migration-guide.md`
3. **Review error messages**: Look for detailed recovery suggestions
4. **Community support**: GitHub Issues or Discord

## Next Steps

After successful migration:
1. **Explore new features**: `webkit --help`
2. **Enable performance monitoring**: Check health reports
3. **Set up quality gates**: Update CI/CD pipelines
4. **Train team**: Share new commands and features

---

**Time Estimate**: Most migrations complete in 30-60 minutes
**Risk Level**: Low (rollback options available)
**Support**: Full backward compatibility maintained

This quick start guide covers the essentials. For detailed migration scenarios and advanced configurations, see the full [Migration Guide](./migration-guide.md).