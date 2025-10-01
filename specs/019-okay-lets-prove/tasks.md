# Tasks: WebKit CLI Implementation Validation

**Input**: Design documents from `/specs/019-okay-lets-prove/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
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
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **CLI project**: `src/`, `tests/` at repository root
- **Validation tools**: `tools/validator/`, `tools/testing/`
- Paths shown below assume CLI project structure

## Phase 3.1: Setup Environment
- [ ] T001 Create test-websites directory for validation testing
- [ ] T002 Set up CLI package rebuild environment
- [ ] T003 [P] Create validation tools directory structure

## Phase 3.2: Validation Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Contract test CLI init command in tests/contract/test_cli_init.py
- [ ] T005 [P] Contract test CLI bootstrap command in tests/contract/test_cli_bootstrap.py
- [ ] T006 [P] Contract test template listing in tests/contract/test_template_list.py
- [ ] T007 [P] Contract test module installation in tests/contract/test_module_install.py
- [ ] T008 [P] Integration test full workflow in tests/integration/test_full_workflow.py

## Phase 3.3: Validation Framework Core Implementation (ONLY after tests are failing)
- [ ] T009 [P] TestProject model in tools/validator/models/test-project.ts
- [ ] T010 [P] ValidationResult model in tools/validator/models/validation-result.ts
- [ ] T011 [P] CLICommand wrapper in tools/validator/models/cli-command.ts
- [ ] T012 Validation service in tools/validator/services/validation-service.ts
- [ ] T013 CLI command executor in tools/validator/services/command-executor.ts
- [ ] T014 File system validator in tools/validator/services/file-system-validator.ts
- [ ] T015 Dependency validator in tools/validator/services/dependency-validator.ts

## Phase 3.4: Integration & End-to-End Testing
- [ ] T016 Create validation orchestrator in tools/validator/orchestrator.ts
- [ ] T017 Implement test website creation workflow
- [ ] T018 Implement blog module installation validation
- [ ] T019 Implement multi-page creation validation
- [ ] T020 Implement build and runtime validation
- [ ] T021 Error handling and logging integration

## Phase 3.5: Actual CLI Validation Execution
- [ ] T022 Execute CLI init command validation test
- [ ] T023 Execute bootstrap command validation test
- [ ] T024 Execute template listing validation test
- [ ] T025 Execute module installation validation test
- [ ] T026 Execute full end-to-end validation test
- [ ] T027 Generate validation report with findings

## Phase 3.6: Polish & Documentation
- [ ] T028 [P] Unit tests for validation models in tests/unit/test_models.py
- [ ] T029 Performance optimization for validation workflow
- [ ] T030 [P] Update validation documentation with findings
- [ ] T031 Create CLI fixes for any discovered issues
- [ ] T032 Run final validation to confirm fixes work

## Dependencies
- Tests (T004-T008) before implementation (T009-T015)
- Framework (T009-T015) before integration (T016-T021)
- Integration before execution (T022-T027)
- Execution before polish (T028-T032)

## Parallel Example
```
# Launch T004-T008 together:
Task: "Contract test CLI init command in tests/contract/test_cli_init.py"
Task: "Contract test CLI bootstrap command in tests/contract/test_cli_bootstrap.py"
Task: "Contract test template listing in tests/contract/test_template_list.py"
Task: "Contract test module installation in tests/contract/test_module_install.py"
Task: "Integration test full workflow in tests/integration/test_full_workflow.py"

# Launch T009-T011 together:
Task: "TestProject model in tools/validator/models/test-project.ts"
Task: "ValidationResult model in tools/validator/models/validation-result.ts"
Task: "CLICommand wrapper in tools/validator/models/cli-command.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- Focus on validating CLI works as documented
- Document any discrepancies found

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - cli-validation.json → validation data structure tests
   - validation-workflow.json → workflow orchestration tests

2. **From Data Model**:
   - 7 entities (TestProject, Module, Page, CLICommand, ValidationResult, ValidationFinding, ValidationError) → model creation tasks [P]
   - State machines → validation logic tasks

3. **From Quickstart**:
   - 9 test steps → validation workflow tasks
   - Error scenarios → error handling tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Integration → Execution → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contracts have corresponding tests
- [ ] All 7 entities have model tasks
- [ ] All tests come before implementation
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] Validation covers all CLI functionality from docs
- [ ] End-to-end test scenario included