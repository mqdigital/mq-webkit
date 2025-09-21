# Tasks: CLI Issues Fix and Enhanced Scaffolding

**Input**: Design documents from `/specs/007-fix-cli-issues/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Available Design Documents
- ✅ **plan.md**: Implementation plan with tech stack and phases
- ✅ **data-model.md**: Core entities (CLICommand, ProjectTemplate, SetupScript, etc.)
- ❌ **research.md**: Not available
- ❌ **contracts/**: Not applicable for CLI tool
- ❌ **quickstart.md**: Not available

## Tech Stack Extracted from plan.md
- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **CLI Framework**: Commander.js
- **Validation**: Zod
- **Build**: Bun + ESBuild
- **Testing**: Vitest, Playwright
- **Quality**: Ultracite

## Architecture Structure
- **Entry**: `src/cli/index.ts`
- **Commands**: `src/cli/commands/`
- **Services**: `src/services/`
- **Utilities**: `src/utils/`

## Execution Flow (main)
```
1. ✅ Loaded plan.md → Extracted tech stack, 4 phases, structure
2. ✅ Loaded data-model.md → Extracted 7 core entities → model tasks
3. ❌ No contracts/ (CLI tool doesn't need API contracts)
4. ❌ No research.md (using plan.md for setup tasks)
5. ✅ Generated tasks by category: Setup → Tests → Core → Integration → Polish
6. ✅ Applied task rules: Different files = [P] for parallel
7. ✅ Numbered tasks sequentially (T001-T015)
8. ✅ Created dependency graph
9. ✅ Generated parallel execution examples
```

## Phase 3.1: Setup (already completed)
- [x] T001 Create CLI project structure per implementation plan
- [x] T002 Initialize TypeScript project with Commander.js dependencies
- [x] T003 [P] Configure linting and formatting tools (Ultracite)

## Phase 3.2: Tests First (TDD) - IN PROGRESS
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Integration Tests (based on user stories from spec.md)
- [ ] T004 [P] Integration test `webkit init` command creates project structure in tests/integration/test-init-cli.spec.ts
- [ ] T005 [P] Integration test setup script installation across platforms in tests/integration/test-setup-scripts.spec.ts
- [ ] T006 [P] Integration test command execution without conflicts in tests/integration/test-command-routing.spec.ts
- [ ] T007 [P] Integration test published package behavior in tests/integration/test-published-package.spec.ts

### Component Addition Tests
- [ ] T008 [P] Integration test multi-component addition to pages in tests/integration/test-component-addition.spec.ts
- [ ] T009 [P] Integration test dependency validation with error handling in tests/integration/test-dependency-validation.spec.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
**Note: Most core implementation is already completed, focus on remaining issues**

### Model Implementation (from data-model.md)
- [x] T010 [P] CLICommand model in src/models/cli-command.ts
- [x] T011 [P] ProjectTemplate model in src/models/project-template.ts
- [x] T012 [P] ValidationError model in src/models/validation-error.ts

### Service Implementation
- [x] T013 ConfigurationService with dependency validation in src/services/config-service.ts
- [x] T014 TemplateService with enhanced project initialization in src/services/template-service.ts

### CLI Command Fixes
- [x] T015 Fix variable scoping in init command (selectedTemplateName) in src/cli/commands/init.ts
- [x] T016 [P] Fix command routing conflicts in src/cli/commands/index.ts
- [x] T017 [P] Implement proper error handling in src/utils/error-handler.ts

### Package Configuration
- [x] T018 Configure npm package for publishing in package.json
- [x] T019 Setup proper exports and types in package.json

## Phase 3.4: Integration
- [x] T020 [P] Create cross-platform setup scripts (setup.sh, setup.ps1, setup.js)
- [x] T021 Integrate ConfigurationService with dependency validation
- [x] T022 Connect TemplateService with project initialization
- [x] T023 Setup script verification and testing

## Phase 3.5: Polish
- [ ] T024 [P] Unit tests for dependency validation in tests/unit/test-dependency-validation.spec.ts
- [ ] T025 [P] Unit tests for setup scripts in tests/unit/test-setup-scripts.spec.ts
- [ ] T026 Performance tests (<200ms for CLI commands)
- [ ] T027 [P] Update SETUP.md documentation
- [ ] T028 [P] Create comprehensive test coverage report
- [ ] T029 Fix remaining dependency validation issue (@types/react incompatible)

## Dependencies
- Tests (T004-T009) before remaining implementation (T024-T029)
- T024 blocks T025, T028
- T029 is final blocking task

## Parallel Example
```
# Launch integration tests together:
Task: "Integration test init command in tests/integration/test-init-cli.spec.ts"
Task: "Integration test setup scripts in tests/integration/test-setup-scripts.spec.ts"
Task: "Integration test command routing in tests/integration/test-command-routing.spec.ts"
Task: "Integration test published package in tests/integration/test-published-package.spec.ts"
Task: "Integration test component addition in tests/integration/test-component-addition.spec.ts"
Task: "Integration test dependency validation in tests/integration/test-dependency-validation.spec.ts"

# Launch unit tests together:
Task: "Unit tests for dependency validation in tests/unit/test-dependency-validation.spec.ts"
Task: "Unit tests for setup scripts in tests/unit/test-setup-scripts.spec.ts"
```

## Remaining Work Summary
**COMPLETED**: ✅ All core CLI fixes (module resolution, command routing, setup scripts, package publishing)
**IN PROGRESS**: ⚠️ Integration and unit tests for verification
**PENDING**: 🔧 Dependency validation fix (@types/react) and final polish

## Execution Priority
1. **HIGH**: Write failing integration tests (T004-T009)
2. **MEDIUM**: Complete unit tests and documentation (T024-T028)
3. **CRITICAL**: Fix dependency validation issue (T029)

## Notes
- [P] tasks = different files, no dependencies
- Core implementation is already completed
- Focus on test coverage and remaining validation issues
- Verify tests fail before implementing final fixes
- Commit after each task completion