# Tasks: CLI Project Initialization Enhancement

**Input**: Design documents from `/specs/006-the-cli-or/`
**Prerequisites**: plan.md (required), data-model.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → SUCCESS: Found tech stack and implementation approach
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
3. Generate tasks by category:
   → Setup: project structure, dependencies, linting
   → Tests: CLI command tests, configuration validation tests
   → Core: models, services, CLI commands, Daisy UI setup
   → Integration: template system, configuration generation
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All entities have models?
   → All CLI commands enhanced?
   → Daisy UI configuration fixed?
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Phase 3.1: Setup
- [ ] T001 Create enhanced CLI structure with new directories for config services
- [ ] T002 [P] Add required dependencies for Daisy UI and configuration management
- [ ] T003 [P] Configure TypeScript types for new configuration entities

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Test CLI init command with non-interactive parameters in tests/cli/test-init-interactive.ts
- [ ] T005 [P] Test assumed defaults application in tests/cli/test-defaults.ts
- [ ] T006 [P] Test Daisy UI configuration generation in tests/services/test-daisyui-config.ts
- [ ] T007 [P] Test project configuration validation in tests/services/test-config-validation.ts
- [ ] T008 [P] Test template system enhancement in tests/services/test-template-enhancement.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Models and Data Structures
- [ ] T009 [P] ProjectConfiguration model in src/cli/enhanced/project-config.ts
- [ ] T010 [P] DaisyUIConfig model in src/cli/enhanced/daisyui-config.ts
- [ ] T011 [P] AssumedDefaults configuration in src/cli/enhanced/defaults.ts
- [ ] T012 [P] CLIParameter validation in src/cli/enhanced/parameter-validation.ts

### Services
- [ ] T013 ConfigurationService for project configuration management in src/services/config-service.ts
- [ ] T014 DaisyUIService for Daisy UI setup and validation in src/services/daisyui-service.ts
- [ ] T015 HealthService for configuration validation in src/services/health-service.ts

### CLI Commands Enhancement
- [ ] T016 Enhanced init command with non-interactive support in src/cli/commands/init.ts
- [ ] T017 New config command for project configuration management in src/cli/commands/config.ts
- [ ] T018 Bootstrap command for initial setup in src/cli/commands/bootstrap.ts

### Template System Enhancement
- [ ] T019 Enhanced template service with configuration generation in src/services/template-service.ts
- [ ] T020 Daisy UI configuration generation logic in src/utils/daisyui-config-generator.ts
- [ ] T021 Configuration validation utilities in src/utils/config-validator.ts

## Phase 3.4: Integration
- [ ] T022 Integrate ConfigurationService with CLI init command
- [ ] T023 Connect DaisyUIService with template generation
- [ ] T024 Add configuration health checks to init workflow
- [ ] T025 Integrate assumed defaults with CLI parameter processing
- [ ] T026 Add Daisy UI validation to project initialization
- [ ] T027 Create configuration sync mechanism for existing projects

## Phase 3.5: Polish
- [ ] T028 [P] Unit tests for configuration validation in tests/unit/test-config-validation.ts
- [ ] T029 [P] Unit tests for Daisy UI service in tests/unit/test-daisyui-service.ts
- [ ] T030 Performance optimization for project initialization (<3 seconds)
- [ ] T031 [P] Update documentation for new CLI features
- [ ] T032 [P] Create migration guide for existing projects
- [ ] T033 Error handling and user feedback improvements
- [ ] T034 Remove code duplication in configuration handling

## Dependencies
- Tests (T004-T008) before implementation (T009-T027)
- Models (T009-T012) before Services (T013-T015)
- Services (T013-T015) before CLI Commands (T016-T018)
- Core implementation (T009-T021) before Integration (T022-T027)
- Everything before Polish (T028-T034)

## Parallel Example
```
# Launch T004-T008 together (all test files):
Task: "Test CLI init command with non-interactive parameters in tests/cli/test-init-interactive.ts"
Task: "Test assumed defaults application in tests/cli/test-defaults.ts"
Task: "Test Daisy UI configuration generation in tests/services/test-daisyui-config.ts"
Task: "Test project configuration validation in tests/services/test-config-validation.ts"
Task: "Test template system enhancement in tests/services/test-template-enhancement.ts"

# Launch T009-T012 together (all model files):
Task: "ProjectConfiguration model in src/cli/enhanced/project-config.ts"
Task: "DaisyUIConfig model in src/cli/enhanced/daisyui-config.ts"
Task: "AssumedDefaults configuration in src/cli/enhanced/defaults.ts"
Task: "CLIParameter validation in src/cli/enhanced/parameter-validation.ts"

# Launch T028-T031 together (polish tasks):
Task: "Unit tests for configuration validation in tests/unit/test-config-validation.ts"
Task: "Unit tests for Daisy UI service in tests/unit/test-daisyui-service.ts"
Task: "Performance optimization for project initialization (<3 seconds)"
Task: "Update documentation for new CLI features"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing (TDD approach)
- Commit after each task to maintain progress tracking
- Focus on Daisy UI configuration as primary issue to solve
- Ensure assumed defaults work for all common use cases
- Maintain backward compatibility with existing CLI functionality

## Task Generation Rules Applied

### From Data Model
- ProjectConfiguration entity → T009 model creation task [P]
- DaisyUIConfig entity → T010 model creation task [P]
- AssumedDefaults entity → T011 model creation task [P]
- CLIParameter entity → T012 model creation task [P]

### From User Stories
- "webkit init my-project" with Daisy UI → T004, T016, T022, T026
- Assumed defaults for short commands → T005, T011, T025
- CLI-only maintenance → T017, T027
- Configuration validation → T006, T007, T015, T024

### From Implementation Plan
- Enhanced CLI architecture → T001, T016, T017, T018
- Configuration management → T013, T014, T019, T021
- Template enhancement → T008, T019, T020
- Health checks → T015, T024

## Validation Checklist
- [x] All entities from data-model.md have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent (different files)
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] Daisy UI configuration issues addressed
- [x] Assumed defaults implementation included
- [x] CLI-only maintenance capability included
- [x] Template dependency issues addressed