# Implementation Tasks: Codebase Cleanup

**Branch**: `016-tidy-up-the` | **Status**: Ready for Implementation
**Goal**: Surgically and safely remove unused files/folders to tidy up the codebase without adding CLI functionality

---

## Task Execution Order

### Phase 1: Safety Verification (Critical Path)

**T001**: Verify current CLI functionality before any cleanup
- [ ] Run `npm run build` and ensure it succeeds
- [ ] Run `npm run test` and ensure all tests pass
- [ ] Test key CLI commands: `webkit --version`, `webkit init --help`, `webkit build --help`
- [ ] Document current working state as baseline
- [ ] **Risk**: LOW - just verification, no changes made

**T002**: Create git safety checkpoint
- [ ] Commit current working state with message "Pre-cleanup baseline"
- [ ] Tag commit for easy rollback: `git tag pre-cleanup-baseline`
- [ ] Verify git status is clean after commit
- [ ] **Risk**: LOW - git operations are reversible

### Phase 2: High Confidence Removal (Safe Files)

**T003**: Remove duplicate package.json file
- [ ] Verify `package 2.json` exists and is a duplicate of `package.json`
- [ ] Compare contents: `diff package.json "package 2.json"`
- [ ] Check for any references to "package 2.json" in codebase
- [ ] Remove duplicate: `rm "package 2.json"`
- [ ] Test `npm run build` still works
- [ ] **Risk**: LOW - obvious duplicate, easily reversible

**T004**: Remove performance test artifacts
- [ ] Verify `performance-test-results.md` exists
- [ ] Verify `comprehensive-test-coverage-report.md` exists
- [ ] Check for any references to these files in the codebase
- [ ] Remove both files: `rm performance-test-results.md comprehensive-test-coverage-report.md`
- [ ] Test that project still builds and tests run
- [ ] **Risk**: LOW - these are generated reports, not source code

### Phase 3: Service Duplicate Analysis (Review Required)

**T005**: Analyze health service duplicates
- [ ] Compare `src/services/health-service.ts` and `src/services/health-service.optimized.ts`
- [ ] Check which version is imported/used in the codebase
- [ ] Identify which version is more recent/complete
- [ ] Document findings and recommendation
- [ ] **Risk**: MEDIUM - requires careful analysis

**T006**: Analyze configuration service duplicates
- [ ] Compare `src/services/configuration.service.ts` and `src/services/configuration.service.optimized.ts`
- [ ] Check which version is imported/used in the codebase
- [ ] Verify no dependencies on the version to be removed
- [ ] Document findings and recommendation
- [ ] **Risk**: MEDIUM - configuration is critical

**T007**: Analyze DaisyUI service duplicates
- [ ] Compare `src/services/daisyui-service.ts` and `src/services/daisyui-service.optimized.ts`
- [ ] Check which version is imported/used in the codebase
- [ ] Verify theme functionality still works after removal
- [ ] Document findings and recommendation
- [ ] **Risk**: MEDIUM - affects UI theming

### Phase 4: Strategic Removal (Based on Analysis)

**T008**: Remove unused health service version
- [ ] Based on T005 analysis, remove the unused version
- [ ] Update any imports if necessary
- [ ] Test CLI health commands still work
- [ ] Verify build and tests still pass
- [ ] **Risk**: MEDIUM - dependent on correct analysis

**T009**: Remove unused configuration service version
- [ ] Based on T006 analysis, remove the unused version
- [ ] Update any imports if necessary
- [ ] Test configuration-dependent functionality
- [ ] Verify build and tests still pass
- [ ] **Risk**: MEDIUM - dependent on correct analysis

**T010**: Remove unused DaisyUI service version
- [ ] Based on T007 analysis, remove the unused version
- [ ] Update any imports if necessary
- [ ] Test theme-related functionality
- [ ] Verify build and tests still pass
- [ ] **Risk**: MEDIUM - dependent on correct analysis

### Phase 5: Final Verification

**T011**: Comprehensive functionality testing
- [ ] Run full test suite: `npm run test`
- [ ] Build project: `npm run build`
- [ ] Test all major CLI commands
- [ ] Check for any broken imports or missing dependencies
- [ ] Verify no references to removed files exist
- [ ] **Risk**: LOW - verification only

**T012**: Final cleanup and documentation
- [ ] Update git status and commit all changes
- [ ] Document what was removed and why
- [ ] Remove any temporary files created during cleanup
- [ ] Verify final git status is clean
- [ ] **Risk**: LOW - final documentation and cleanup

---

## Task Dependencies

```
T001 → T002 → T003 → T004 → T005 → T006 → T007 → T008 → T009 → T010 → T011 → T012
```

- **T001 and T002** must be completed first (safety baseline)
- **T003 and T004** can be done in parallel [P] after T002
- **T005, T006, T007** can be done in parallel [P] after T004
- **T008, T009, T010** depend on their respective analysis tasks
- **T011 and T012** are final verification tasks

## Risk Assessment

### LOW Risk Tasks:
- **T001, T002**: Verification and git operations
- **T003, T004**: Removing obvious duplicates and test artifacts
- **T011, T012**: Final verification and documentation

### MEDIUM Risk Tasks:
- **T005, T006, T007**: Analysis tasks (no changes made)
- **T008, T009, T010**: Removal based on analysis

### Risk Mitigation:
1. **Git checkpoints** before each major change
2. **Functionality testing** after each removal
3. **Incremental commits** for easy rollback
4. **Document decisions** for future reference

## Success Criteria

### Must Complete:
- [ ] All duplicate files safely removed
- [ ] No broken imports or dependencies
- [ ] All CLI commands still work correctly
- [ ] Build and test processes still succeed
- [ ] Git history clean with proper commits

### Should Complete:
- [ ] Reduced codebase complexity
- [ ] Clear documentation of changes made
- [ ] No performance degradation
- [ ] Easy rollback points identified

## Rollback Strategy

### Immediate Rollback:
```bash
# For individual changes
git checkout HEAD~1 path/to/file

# For complete rollback
git reset --hard pre-cleanup-baseline
```

### Git Safety:
- Each major change committed separately
- Clear commit messages for easy identification
- Tags created for major checkpoints

## Estimated Time

- **T001-T002**: 15 minutes (safety verification)
- **T003-T004**: 10 minutes (obvious removals)
- **T005-T007**: 30 minutes (analysis tasks)
- **T008-T010**: 20 minutes (strategic removals)
- **T011-T012**: 15 minutes (final verification)

**Total Estimated Time**: ~1.5 hours

## Next Steps

1. **Start with T001**: Verify current functionality
2. **Proceed sequentially** through tasks
3. **Test thoroughly** after each removal
4. **Document decisions** for future reference
5. **Commit incrementally** for easy rollback

---

**Tasks Ready**: Execute in order, following safety guidelines and testing after each change.