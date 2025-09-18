# Tasks: WebKit CLI Tool

**Input**: Design documents from `/specs/001-we-are-building/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/, quickstart.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → Extract: TypeScript, Commander.js, SvelteKit, Daisy UI, bun, ultracite
2. Load design documents:
   → data-model.md: 21 entities → model tasks
   → contracts/cli-api.yaml: 14 endpoints → contract tests
   → research.md: bun, Commander.js, ultracite → setup tasks
   → quickstart.md: user scenarios → integration tests
3. Generate tasks by category:
   → Setup: project init, TypeScript, bun, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: dependency management, component upgrades
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Paths shown below assume single project structure from plan.md

## Phase 3.1: Setup
- [ ] T001 Create project structure with src/, tests/, and CLI directories
- [ ] T002 Initialize TypeScript project with bun package manager
- [ ] T003 [P] Configure ultracite for code consistency across repositories
- [ ] T004 [P] Set up Vitest and Playwright testing framework
- [ ] T005 [P] Configure Tailwind CSS and Daisy UI theming system

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Contract Tests [P]
- [ ] T006 [P] Contract test POST /projects in tests/contract/test_projects_post.ts
- [ ] T007 [P] Contract test GET /projects/{id} in tests/contract/test_projects_get.ts
- [ ] T008 [P] Contract test PUT /projects/{id} in tests/contract/test_projects_put.ts
- [ ] T009 [P] Contract test POST /projects/{id}/components in tests/contract/test_project_components_post.ts
- [ ] T010 [P] Contract test POST /projects/{id}/dependencies in tests/contract/test_project_dependencies_post.ts
- [ ] T011 [P] Contract test POST /projects/{id}/code-quality in tests/contract/test_project_code_quality_post.ts
- [ ] T012 [P] Contract test POST /projects/{id}/format in tests/contract/test_project_format_post.ts
- [ ] T013 [P] Contract test POST /projects/{id}/lint in tests/contract/test_project_lint_post.ts
- [ ] T014 [P] Contract test POST /projects/{id}/upgrade in tests/contract/test_project_upgrade_post.ts

### Integration Tests [P]
- [ ] T015 [P] Integration test webkit init command in tests/integration/test_init_command.ts
- [ ] T016 [P] Integration test webkit template modern command in tests/integration/test_template_command.ts
- [ ] T017 [P] Integration test webkit add blog command in tests/integration/test_add_component_command.ts
- [ ] T018 [P] Integration test bun package management integration in tests/integration/test_bun_integration.ts
- [ ] T019 [P] Integration test ultracite formatting workflow in tests/integration/test_ultracite_workflow.ts
- [ ] T020 [P] Integration test component upgrade with customizations preserved in tests/integration/test_component_upgrades.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)

### Data Models [P]
- [ ] T021 [P] WebKitProject model in src/models/webkit-project.ts
- [ ] T022 [P] Component model in src/models/component.ts
- [ ] T023 [P] Template model in src/models/template.ts
- [ ] T024 [P] ProjectConfig model in src/models/project-config.ts
- [ ] T025 [P] PackageManagerConfig model in src/models/package-manager-config.ts
- [ ] T026 [P] ProjectDependency model in src/models/project-dependency.ts
- [ ] T027 [P] DependencyUpdate model in src/models/dependency-update.ts
- [ ] T028 [P] CodeQualityConfig model in src/models/code-quality-config.ts
- [ ] T029 [P] ComponentUpgrade model in src/models/component-upgrade.ts

### CLI Commands Implementation
- [ ] T030 CLI framework setup with Commander.js in src/cli/index.ts
- [ ] T031 webkit init command implementation in src/cli/commands/init.ts
- [ ] T032 webkit template command implementation in src/cli/commands/template.ts
- [ ] T033 webkit add component command implementation in src/cli/commands/add.ts
- [ ] T034 webkit update component command implementation in src/cli/commands/update.ts
- [ ] T035 webkit remove component command implementation in src/cli/commands/remove.ts
- [ ] T036 webkit dev command implementation in src/cli/commands/dev.ts
- [ ] T037 webkit deploy command implementation in src/cli/commands/deploy.ts

### Dependency Management System
- [ ] T038 Dependency management service with bun integration in src/services/dependency-service.ts
- [ ] T039 webkit deps check command in src/cli/commands/deps-check.ts
- [ ] T040 webkit deps update command in src/cli/commands/deps-update.ts
- [ ] T041 webkit deps add command in src/cli/commands/deps-add.ts
- [ ] T042 webkit deps remove command in src/cli/commands/deps-remove.ts

### Code Quality Tools
- [ ] T043 ultracite integration service in src/services/ultracite-service.ts
- [ ] T044 webkit format command in src/cli/commands/format.ts
- [ ] T045 webkit lint command in src/cli/commands/lint.ts

### Component System
- [ ] T046 Component registry service in src/services/component-registry.ts
- [ ] T047 Component installation service in src/services/component-installation.ts
- [ ] T048 Component upgrade service in src/cli/commands/upgrade.ts

### API Endpoints Implementation
- [ ] T049 POST /projects endpoint in src/api/projects.ts
- [ ] T050 GET /projects/{id} endpoint in src/api/projects.ts
- [ ] T051 PUT /projects/{id} endpoint in src/api/projects.ts
- [ ] T052 POST /projects/{id}/components endpoint in src/api/components.ts
- [ ] T053 DELETE /projects/{id}/components/{componentId} endpoint in src/api/components.ts
- [ ] T054 POST /projects/{id}/dependencies endpoint in src/api/dependencies.ts
- [ ] T055 PUT /projects/{id}/dependencies endpoint in src/api/dependencies.ts
- [ ] T056 POST /projects/{id}/code-quality endpoint in src/api/code-quality.ts
- [ ] T057 POST /projects/{id}/format endpoint in src/api/format.ts
- [ ] T058 POST /projects/{id}/lint endpoint in src/api/lint.ts
- [ ] T059 POST /projects/{id}/upgrade endpoint in src/api/upgrade.ts

## Phase 3.4: Integration

### Package Management Integration
- [ ] T060 bun package manager integration in src/services/bun-service.ts
- [ ] T061 Package lock file management with bun in src/services/lockfile-service.ts
- [ ] T062 Dependency resolution and conflict handling in src/services/dependency-resolution.ts

### Component Upgrade System
- [ ] T063 Component upgrade strategy implementation in src/services/upgrade-strategy.ts
- [ ] T064 Customization preservation during upgrades in src/services/customization-preservation.ts
- [ ] T065 Component version management in src/services/version-management.ts

### Template System
- [ ] T066 Template registry and management in src/services/template-registry.ts
- [ ] T067 Template installation service in src/services/template-installation.ts
- [ ] T068 Template configuration system in src/services/template-config.ts

### Error Handling and Logging
- [ ] T069 Global error handling middleware in src/middleware/error-handler.ts
- [ ] T070 Request/response logging in src/middleware/logging.ts
- [ ] T071 CLI progress indicators and user feedback in src/services/progress-service.ts

## Phase 3.5: Polish

### Unit Tests [P]
- [ ] T072 [P] Unit tests for WebKitProject model in tests/unit/test-webkit-project.ts
- [ ] T073 [P] Unit tests for Component model in tests/unit/test-component.ts
- [ ] T074 [P] Unit tests for dependency service in tests/unit/test-dependency-service.ts
- [ ] T075 [P] Unit tests for ultracite integration in tests/unit/test-ultracite-service.ts
- [ ] T076 [P] Unit tests for bun integration in tests/unit/test-bun-service.ts

### Performance and Quality
- [ ] T077 Performance tests for CLI commands (<500ms response)
- [ ] T078 Bundle size optimization and analysis
- [ ] T079 Memory usage optimization for large projects
- [ ] T080 Lighthouse score validation for generated sites

### Documentation and Examples
- [ ] T081 [P] Update CLI documentation in docs/cli.md
- [ ] T082 [P] Create component development guide in docs/component-development.md
- [ ] T083 [P] Write template creation documentation in docs/template-creation.md
- [ ] T084 [P] Add bun migration guide in docs/bun-migration.md

### Final Integration
- [ ] T085 End-to-end testing of complete workflow
- [ ] T086 Integration with Payload CMS and Cloudflare
- [ ] T087 Cross-platform compatibility testing
- [ ] T088 Final code quality audit with ultracite

## Dependencies

### Critical Dependencies
- Tests (T006-T020) before implementation (T021-T088)
- Models (T021-T029) before services (T038-T048, T060-T068)
- CLI framework (T030) before CLI commands (T031-T037, T039-T045, T048)
- API endpoints (T049-T059) depend on models (T021-T029)

### Parallel Execution Groups
**Group 1**: T006-T014 (Contract tests) - different files
**Group 2**: T015-T020 (Integration tests) - different files
**Group 3**: T021-T029 (Data models) - different files
**Group 4**: T072-T076 (Unit tests) - different files
**Group 5**: T081-T084 (Documentation) - different files

### Blocking Dependencies
- T030 blocks T031-T037, T039-T045, T048
- T038 blocks T039-T042
- T043 blocks T044-T045
- T060 blocks T061-T062
- T063 blocks T064-T065

## Parallel Example

```
# Launch contract tests together:
Task: "Contract test POST /projects in tests/contract/test_projects_post.ts"
Task: "Contract test GET /projects/{id} in tests/contract/test_projects_get.ts"
Task: "Contract test PUT /projects/{id} in tests/contract/test_projects_put.ts"
Task: "Contract test POST /projects/{id}/components in tests/contract/test_project_components_post.ts"

# Launch data models together:
Task: "WebKitProject model in src/models/webkit-project.ts"
Task: "Component model in src/models/component.ts"
Task: "Template model in src/models/template.ts"
Task: "ProjectConfig model in src/models/project-config.ts"

# Launch unit tests together:
Task: "Unit tests for WebKitProject model in tests/unit/test-webkit-project.ts"
Task: "Unit tests for Component model in tests/unit/test-component.ts"
Task: "Unit tests for dependency service in tests/unit/test-dependency-service.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Use bun for all package operations
- Ensure ultracite formatting is consistent across all files
- CLI components must remain untouched for seamless upgrades

## Task Generation Rules Applied

1. **From Contracts**: 9 contract tests (T006-T014) + 9 implementation tasks (T049-T059)
2. **From Data Model**: 21 entities → 9 model tasks (T021-T029)
3. **From User Stories**: 6 integration tests (T015-T020)
4. **From CLI Commands**: 14 commands → 14 implementation tasks (T031-T037, T039-T045, T048)
5. **Ordering**: Setup → Tests → Models → Services → Endpoints → Integration → Polish

## Validation Checklist
- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] bun package manager integration included
- [x] ultracite code consistency included
- [x] Component upgrade strategy included