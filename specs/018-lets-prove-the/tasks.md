# Tasks: WebKit CLI Implementation Fix

**Input**: Design documents from `/specs/018-lets-prove-the/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/, quickstart.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Extract: tech stack (TypeScript/Node.js), libraries (SvelteKit, Daisy UI), structure (single project)
2. Load design documents:
   → data-model.md: Extract 5 entities → model tasks
   → contracts/: 2 files → contract test tasks
   → research.md: Extract critical issues → setup/fix tasks
   → quickstart.md: Extract test scenarios → validation tasks
3. Generate tasks by category:
   → Setup: CLI analysis, test environment, dependency validation
   → Tests: contract tests, integration tests, validation tests
   → Core: CLI command fixes, template system, error handling
   → Integration: dependency management, project creation flow
   → Polish: comprehensive testing, documentation
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All critical issues addressed?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root (CLI tool)
- **CLI source**: `/opt/homebrew/lib/node_modules/@webkit/cli/src/`
- **Project generation**: Generated projects in user-specified directories

## Phase 3.1: Setup & Analysis
- [ ] T001 Analyze current CLI implementation structure at `/opt/homebrew/lib/node_modules/@webkit/cli/src/`
- [ ] T002 Create test environment for CLI fixes in `tests/cli-fixes/`
- [ ] T003 [P] Set up dependency validation analysis tools in `tools/dependency-validator/`
- [ ] T004 [P] Create template system mapping utilities in `tools/template-mapper/`

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T005 [P] Contract test CLI init command in `tests/contract/test_cli_init.py`
- [ ] T006 [P] Contract test CLI bootstrap command in `tests/contract/test_cli_bootstrap.py`
- [ ] T007 [P] Contract test template name resolution in `tests/contract/test_template_resolution.py`
- [ ] T008 [P] Contract test error handling system in `tests/contract/test_error_handling.py`
- [ ] T009 [P] Integration test project creation workflow in `tests/integration/test_project_creation.py`
- [ ] T010 [P] Integration test template system functionality in `tests/integration/test_template_system.py`

## Phase 3.3: Core Implementation - Project Creation Fixes
- [ ] T011 Fix dependency validation logic in `src/cli/dependency-validator.ts`
- [ ] T012 Fix "options is not defined" error in bootstrap command in `src/cli/bootstrap.ts`
- [ ] T013 Implement template name-to-UUID mapping in `src/cli/template-resolver.ts`
- [ ] T014 Fix "Incompatible dependency: @types/react" validation in `src/cli/dependency-validator.ts`
- [ ] T015 Improve CLI init command success/error reporting in `src/cli/init.ts`

## Phase 3.4: Core Implementation - Template System
- [ ] T016 [P] Create template name mapping service in `src/services/template-mapping.ts`
- [ ] T017 [P] Update template listing to show names and IDs in `src/cli/template-commands.ts`
- [ ] T018 Fix template validation logic in `src/cli/template-validator.ts`
- [ ] T019 Update template resolution for init command in `src/cli/init.ts`
- [ ] T020 Update template resolution for bootstrap command in `src/cli/bootstrap.ts`

## Phase 3.5: Core Implementation - Error Handling
- [ ] T021 [P] Implement standardized CLI error types in `src/types/cli-errors.ts`
- [ ] T022 [P] Create error message formatter in `src/services/error-formatter.ts`
- [ ] T023 Fix misleading success message logging in `src/services/logging.ts`
- [ ] T024 Implement proper error recovery suggestions in `src/services/error-recovery.ts`
- [ ] T025 Add rollback mechanism for failed operations in `src/services/operation-rollback.ts`

## Phase 3.6: Integration & Validation
- [ ] T026 Integrate dependency validator fixes with init command in `src/cli/init.ts`
- [ ] T027 Integrate template resolver with CLI commands in `src/cli/command-integration.ts`
- [ ] T028 Implement comprehensive input validation in `src/services/input-validator.ts`
- [ ] T029 Create end-to-end project creation flow in `src/services/project-creator.ts`
- [ ] T030 Add system validation checks in `src/services/system-validator.ts`

## Phase 3.7: Testing & Validation
- [ ] T031 [P] Create validation test suite for all critical fixes in `tests/validation/critical-fixes.py`
- [ ] T032 [P] Create performance tests for project creation speed in `tests/performance/project-creation.py`
- [ ] T033 [P] Create edge case tests for invalid inputs in `tests/validation/edge-cases.py`
- [ ] T034 [P] Create compatibility tests across package managers in `tests/compatibility/package-managers.py`
- [ ] T035 Execute quickstart validation scenarios in `tests/validation/quickstart-scenarios.py`

## Phase 3.8: Documentation & Polish
- [ ] T036 [P] Update CLI command documentation in `docs/commands/`
- [ ] T037 [P] Create troubleshooting guide for common errors in `docs/troubleshooting/`
- [ ] T038 [P] Update error message documentation in `docs/error-handling/`
- [ ] T039 Run comprehensive test suite against all fixes
- [ ] T040 Validate fixes against original quickstart guide requirements

## Dependencies
- Tests (T005-T010) before core implementation (T011-T030)
- Setup tasks (T001-T004) before testing (T005-T010)
- Core fixes (T011-T025) before integration (T026-T030)
- Integration (T026-T030) before validation (T031-T035)
- Validation (T031-T035) before polish (T036-T040)

## Parallel Execution Groups

### Group 1 - Setup & Analysis (Can run together):
```
Task: "Analyze current CLI implementation structure at /opt/homebrew/lib/node_modules/@webkit/cli/src/"
Task: "Create test environment for CLI fixes in tests/cli-fixes/"
Task: "Set up dependency validation analysis tools in tools/dependency-validator/"
Task: "Create template system mapping utilities in tools/template-mapper/"
```

### Group 2 - Contract Tests (Can run together):
```
Task: "Contract test CLI init command in tests/contract/test_cli_init.py"
Task: "Contract test CLI bootstrap command in tests/contract/test_cli_bootstrap.py"
Task: "Contract test template name resolution in tests/contract/test_template_resolution.py"
Task: "Contract test error handling system in tests/contract/test_error_handling.py"
```

### Group 3 - Integration Tests (Can run together):
```
Task: "Integration test project creation workflow in tests/integration/test_project_creation.py"
Task: "Integration test template system functionality in tests/integration/test_template_system.py"
```

### Group 4 - Template System (Can run together):
```
Task: "Create template name mapping service in src/services/template-mapping.ts"
Task: "Update template listing to show names and IDs in src/cli/template-commands.ts"
Task: "Implement standardized CLI error types in src/types/cli-errors.ts"
Task: "Create error message formatter in src/services/error-formatter.ts"
```

### Group 5 - Validation Testing (Can run together):
```
Task: "Create validation test suite for all critical fixes in tests/validation/critical-fixes.py"
Task: "Create performance tests for project creation speed in tests/performance/project-creation.py"
Task: "Create edge case tests for invalid inputs in tests/validation/edge-cases.py"
Task: "Create compatibility tests across package managers in tests/compatibility/package-managers.py"
```

## Critical Path (Sequential Dependencies)
```
T001 → T005 → T011 → T015 → T026 → T031 → T039 → T040
```

## Notes
- [P] tasks = different files, no dependencies between them
- Tests MUST fail before implementing corresponding fixes
- Focus on critical issues first: project creation, template system, error handling
- Validate all fixes against quickstart guide scenarios
- Test across different package managers (npm, bun, yarn)
- Ensure backward compatibility where possible

## Task Generation Rules Applied

1. **From Contracts**:
   - `cli-commands.json` → T005, T006 (contract tests)
   - `error-handling.json` → T008 (contract test)

2. **From Data Model**:
   - CLI Command entity → T011, T012, T015 (command fixes)
   - Template entity → T016-T020 (template system)
   - CLIError entity → T021-T025 (error handling)
   - ProjectConfiguration entity → T026-T028 (integration)
   - TestScenario entity → T031-T035 (validation)

3. **From User Stories & Research**:
   - Project creation fixes → T011, T012, T014, T015
   - Template system fixes → T013, T016-T020
   - Error handling improvements → T021-T025
   - Quickstart validation → T035, T039, T040

4. **Ordering**:
   - Setup → Tests → Core Fixes → Integration → Validation → Polish
   - Tests before implementation (TDD)
   - Critical fixes before enhancements

## Validation Checklist ✅

- [x] All contracts have corresponding tests (2 contracts → 4 tests)
- [x] All entities have model tasks (5 entities → 15+ implementation tasks)
- [x] All tests come before implementation (T005-T010 before T011-T030)
- [x] Parallel tasks truly independent (different files, no shared dependencies)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Critical issues from research addressed (project creation, template system, error handling)
- [x] Quickstart scenarios covered (T035, T039, T040)

**Status**: READY FOR EXECUTION - 40 tasks generated covering all critical WebKit CLI fixes