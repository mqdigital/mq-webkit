# Research: Codebase Cleanup Strategy

## Research Findings

### 1. File Analysis Results

#### Identified Issues:
- **Duplicate package.json**: Found `package 2.json` (with space in name) which appears to be a duplicate or backup
- **Performance test artifacts**: Found `performance-test-results.md` and `comprehensive-test-coverage-report.md` in root
- **Git status shows deleted files**: Multiple files marked as deleted (D) in git status from previous cleanup
- **Test workflow directory**: `test-cli-workflow-*` mentioned in git status but directory not found

#### Webkit Project Files:
- **Large number of .webkit/projects/*.json files**: 50+ project configuration files
- **These appear to be active project state files used by the CLI**
- **Decision**: Preserve these as they're part of core functionality

#### Service Layer Analysis:
- **Multiple service implementations**: Found both optimized and non-optimized versions (e.g., `health-service.ts` vs `health-service.optimized.ts`)
- **Recent refactoring evidence**: Many services were recently implemented in specs/015
- **Decision**: Need careful analysis to determine which versions are active

### 2. Research Questions Resolved

#### FR-006: Criteria for determining "outdated or unused"
**Decision**: Files are considered outdated if:
1. Duplicate files with similar names (e.g., `package 2.json`)
2. Test artifacts and temporary files in root directory
3. Backup or temporary files not in version control
4. Deprecated service implementations (optimized vs non-optimized)
5. Files referenced in git status as deleted but still present

#### FR-008: Handling files for different environments
**Decision**:
- Environment-specific files should be preserved
- Configuration files for different deployment scenarios are essential
- Template configurations for different site types are part of core functionality

### 3. Technical Approach Decisions

#### Safe Removal Strategy:
1. **Reference Analysis**: Check import/export statements before deletion
2. **Git Status Check**: Verify files aren't part of version control
3. **Backup Creation**: Archive files before deletion
4. **Test Validation**: Ensure CLI functionality remains intact
5. **Surgical Precision**: Only remove files with clear justification

#### Exclusion Criteria:
- **Core CLI files**: All files in src/ directory that are actively used
- **Configuration files**: All .config, .json files that are active
- **Template files**: Essential for CLI functionality
- **Test files**: Part of testing infrastructure
- **Documentation**: Preserve all markdown documentation

### 4. Risk Assessment

#### High-Risk Areas:
- **Service layer**: Multiple versions could indicate active development
- **Project configurations**: .webkit/projects files are core functionality
- **Templates**: Essential for CLI operations

#### Low-Risk Areas:
- **Duplicate package.json**: Clearly a duplicate
- **Test artifacts**: Performance reports can be regenerated
- **Temporary files**: Safe to remove if not referenced

### 5. Implementation Strategy

#### Phase 1: Analysis (Safe)
- Identify specific files to remove based on clear criteria
- No complex tooling needed - direct file analysis
- Focus on obvious candidates: duplicates, test artifacts, legacy files

#### Phase 2: Validation (Safer)
- Check git status to ensure files aren't tracked
- Verify no imports/exports reference removal candidates
- Test core CLI functionality before and after

#### Phase 3: Execution (Safest)
- Manual removal of identified files
- No new CLI functionality added
- Simple, surgical approach

### 6. Alternatives Considered

#### Alternative 1: Build Cleanup CLI Tool
- **Pros**: Reusable, systematic approach
- **Cons**: Over-engineering for one-time cleanup
- **Rejected**: User explicitly stated no new functionality needed

#### Alternative 2: Complex Automated System
- **Pros**: Comprehensive analysis
- **Cons**: High development effort, potential for bugs
- **Rejected**: Overkill for simple cleanup task

#### Selected: Manual Surgical Cleanup
- **Pros**: Simple, safe, direct approach
- **Cons**: Manual effort required
- **Rationale**: Meets user requirements exactly - no new functionality, just cleanup

---

**Research Complete**: All NEEDS CLARIFICATION resolved. Ready for Phase 1 design.