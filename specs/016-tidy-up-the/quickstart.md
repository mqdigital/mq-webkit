# Quickstart: Codebase Cleanup

## Overview

This guide provides a simple, manual approach to cleaning up the Webkit CLI codebase by removing old, legacy, and/or test files without adding any new CLI functionality.

## Prerequisites

- Node.js 18+ installed
- Webkit CLI repository cloned
- Write permissions to the codebase
- Git installed (for safety checks)

## Manual Cleanup Process

### Step 1: Identify Files for Removal

Based on analysis, the following files are safe to remove:

#### High Priority (Safe to Remove):
1. **Duplicate package.json**: `package 2.json` (clear duplicate)
2. **Performance test artifacts**:
   - `performance-test-results.md`
   - `comprehensive-test-coverage-report.md`

#### Medium Priority (Review First):
1. **Service duplicates**: Check which version is active:
   - `health-service.ts` vs `health-service.optimized.ts`
   - `configuration.service.ts` vs `configuration.service.optimized.ts`
   - `daisyui-service.ts` vs `daisyui-service.optimized.ts`

#### Low Priority (Keep unless certain):
- **.webkit/projects/*.json** files (50+ files) - These are active CLI project configurations
- **Template files** - Essential for CLI functionality
- **Core service files** from specs/015 implementation

### Step 2: Safety Checks Before Removal

For each file you want to remove:

```bash
# 1. Check if file is tracked by git
git status --porcelain | grep <filename>

# 2. Check for imports/references in the codebase
grep -r "import.*<filename>" src/
grep -r "require.*<filename>" src/
grep -r "<filename>" src/

# 3. Test CLI functionality before removal
npm run build
npm run test
webkit --version
```

### Step 3: Perform Cleanup

```bash
# Example: Remove the duplicate package.json
rm "package 2.json"

# Example: Remove performance test artifacts
rm performance-test-results.md
rm comprehensive-test-coverage-report.md

# For service duplicates - compare first:
diff health-service.ts health-service.optimized.ts
# Keep the active version, remove the other
```

### Step 4: Verify Functionality

After each removal, test critical functionality:

```bash
# Build the project
npm run build

# Run tests
npm run test

# Test CLI commands
webkit --version
webkit init --help
webkit build --help

# Check git status
git status
```

## Safety Guidelines

### Files to Keep
- **Core CLI functionality** in `src/cli/`
- **Active services** implemented in specs/015
- **Template files** in `src/templates/`
- **Module implementations** in `src/modules/`
- **Test files** (they serve a purpose)
- **Configuration files** (package.json, tsconfig.json, etc.)

### When in Doubt
1. **Compare files** to see which is more recent/complete
2. **Check git history** to see when files were last modified
3. **Test functionality** before and after removal
4. **Commit changes** in small batches for easy rollback

### Git Safety
```bash
# Before cleanup, commit current state
git add .
git commit -m "Before cleanup: save current state"

# After each removal, test and commit
git add .
git commit -m "Cleanup: removed <filename>"

# If issues occur, rollback:
git reset --hard HEAD~1
```

## Specific Cleanup Tasks

### Task 1: Remove Duplicate Files
```bash
# Remove duplicate package.json
rm "package 2.json"

# Verify package.json still works
npm run build
```

### Task 2: Remove Test Artifacts
```bash
# Remove performance test reports
rm performance-test-results.md
rm comprehensive-test-coverage-report.md

# Verify no references exist
grep -r "performance-test-results" src/ || echo "No references found"
```

### Task 3: Clean Up Service Duplicates
```bash
# Compare service files
diff src/services/health-service.ts src/services/health-service.optimized.ts

# Remove the older/unused version after confirming
# rm src/services/health-service.optimized.ts  # OR
# rm src/services/health-service.ts
```

### Task 4: Check for Other Issues
```bash
# Look for temporary files
find . -name "*.tmp" -o -name "temp*" -o -name ".DS_Store" 2>/dev/null

# Check for large files that might be artifacts
find . -type f -size +10M -not -path "./node_modules/*" -not -path "./.git/*"

# Check for empty directories
find . -type d -empty 2>/dev/null
```

## Verification Checklist

After cleanup, verify:

- [ ] All Webkit CLI commands work correctly
- [ ] `npm run build` succeeds
- [ ] `npm run test` passes
- [ ] No broken imports in the codebase
- [ ] Git status shows expected changes only
- [ ] Core functionality from specs/015 still works

## Rollback Plan

If cleanup causes issues:

```bash
# Reset to last known good state
git log --oneline -5
git reset --hard <commit-hash>

# Or stash changes and restore
git stash
git stash drop
```

## Next Steps

1. **Start small**: Remove obvious duplicates first
2. **Test often**: Verify functionality after each change
3. **Document changes**: Keep a log of what was removed and why
4. **Commit incrementally**: Small commits make rollback easier
5. **Communicate**: Let team know about significant cleanup changes

---

**Quickstart Complete**: Ready for manual codebase cleanup!