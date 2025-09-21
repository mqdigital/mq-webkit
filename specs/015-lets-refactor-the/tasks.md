# Tasks: CLI Refactor and Documentation Overhaul

**Input**: Design documents from `/specs/015-lets-refactor-the/`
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
- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 3.1: Setup
- [ ] T001 Create CLI project structure with src/cli/, src/templates/, src/utils/, src/modules/, and tests/ directories
- [ ] T002 Initialize TypeScript project with SvelteKit, Tailwind CSS, Daisy UI, mdsvex, Bun, Commander.js, Inquirer, and Chalk dependencies
- [ ] T003 [P] Configure Ultractite for linting and formatting across CLI repository and all generated client websites, TypeScript strict mode, and Vitest configuration

## Phase 3.2: Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**
- [ ] T004 [P] Contract test POST /api/v1/projects in tests/contract/test_projects_post.test.ts
- [ ] T005 [P] Contract test GET /api/v1/projects/{id} in tests/contract/test_projects_get.test.ts
- [ ] T006 [P] Contract test POST /api/v1/projects/{projectId}/modules in tests/contract/test_modules_post.test.ts
- [ ] T007 [P] Contract test GET /api/v1/blog/posts in tests/contract/test_blog_posts_get.test.ts
- [ ] T008 [P] Contract test POST /api/v1/blog/posts in tests/contract/test_blog_posts_post.test.ts
- [ ] T009 [P] Contract test GET /api/v1/case-studies in tests/contract/test_case_studies_get.test.ts
- [ ] T010 [P] Contract test GET /api/v1/projects/portfolio in tests/contract/test_portfolio_projects_get.test.ts
- [ ] T011 [P] Contract test GET /api/v1/testimonials in tests/contract/test_testimonials_get.test.ts
- [ ] T012 [P] Contract test GET /api/v1/team in tests/contract/test_team_get.test.ts
- [ ] T013 [P] Contract test GET /api/v1/services in tests/contract/test_services_get.test.ts
- [ ] T014 [P] Contract test GET /api/v1/faq in tests/contract/test_faq_get.test.ts
- [ ] T015 [P] Contract test GET /api/v1/navigation/{type} in tests/contract/test_navigation_get.test.ts
- [ ] T016 [P] Contract test GET /api/v1/config in tests/contract/test_config_get.test.ts
- [ ] T017 [P] Contract test GET /api/v1/search in tests/contract/test_search_get.test.ts
- [ ] T018 [P] Integration test CLI init command workflow in tests/integration/test_cli_init_workflow.test.ts
- [ ] T019 [P] Integration test CLI add module command in tests/integration/test_cli_add_module.test.ts
- [ ] T020 [P] Integration test CLI create content command in tests/integration/test_cli_create_content.test.ts
- [ ] T021 [P] Integration test website scaffolding with SvelteKit in tests/integration/test_sveltekit_scaffolding.test.ts
- [ ] T022 [P] Integration test module installation and rollback in tests/integration/test_module_installation.test.ts

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T023 [P] WebsiteProject entity model in src/types/models.ts
- [ ] T024 [P] Module entity model in src/types/models.ts
- [ ] T025 [P] BlogPost entity model in src/types/models.ts
- [ ] T026 [P] CaseStudy entity model in src/types/models.ts
- [ ] T027 [P] Project entity model in src/types/models.ts
- [ ] T028 [P] Testimonial entity model in src/types/models.ts
- [ ] T029 [P] TeamMember entity model in src/types/models.ts
- [ ] T030 [P] Service entity model in src/types/models.ts
- [ ] T031 [P] FAQItem entity model in src/types/models.ts
- [ ] T032 [P] NavigationItem entity model in src/types/models.ts
- [ ] T033 [P] API response types and interfaces in src/types/api.ts
- [ ] T034 [P] CLI command types and interfaces in src/types/cli.ts
- [ ] T035 [P] Validation utilities and schemas in src/utils/validation.ts
- [ ] T036 [P] File system utilities in src/utils/filesystem.ts
- [ ] T037 [P] Template engine utilities in src/utils/template.ts
- [ ] T038 [P] Configuration management utilities in src/utils/config.ts
- [ ] T039 [P] CLI base command structure in src/cli/base-command.ts
- [ ] T040 [P] CLI init command implementation in src/cli/commands/init.ts
- [ ] T041 [P] CLI add module command in src/cli/commands/add.ts
- [ ] T042 [P] CLI remove module command in src/cli/commands/remove.ts
- [ ] T043 [P] CLI create content command in src/cli/commands/create.ts
- [ ] T044 [P] CLI build command in src/cli/commands/build.ts
- [ ] T045 [P] CLI dev command in src/cli/commands/dev.ts
- [ ] T046 [P] CLI uninstall command in src/cli/commands/uninstall.ts
- [ ] T047 POST /api/v1/projects endpoint in src/api/routes/projects.ts
- [ ] T048 GET /api/v1/projects/{id} endpoint in src/api/routes/projects.ts
- [ ] T049 PUT /api/v1/projects/{id} endpoint in src/api/routes/projects.ts
- [ ] T050 DELETE /api/v1/projects/{id} endpoint in src/api/routes/projects.ts
- [ ] T051 POST /api/v1/projects/{projectId}/modules endpoint in src/api/routes/modules.ts
- [ ] T052 DELETE /api/v1/projects/{projectId}/modules/{moduleId} endpoint in src/api/routes/modules.ts
- [ ] T053 GET /api/v1/projects/{projectId}/modules endpoint in src/api/routes/modules.ts
- [ ] T054 GET /api/v1/blog/posts endpoint in src/api/routes/blog.ts
- [ ] T055 GET /api/v1/blog/posts/{slug} endpoint in src/api/routes/blog.ts
- [ ] T056 POST /api/v1/blog/posts endpoint in src/api/routes/blog.ts
- [ ] T057 PUT /api/v1/blog/posts/{id} endpoint in src/api/routes/blog.ts
- [ ] T058 DELETE /api/v1/blog/posts/{id} endpoint in src/api/routes/blog.ts
- [ ] T059 GET /api/v1/case-studies endpoint in src/api/routes/case-studies.ts
- [ ] T060 GET /api/v1/case-studies/{slug} endpoint in src/api/routes/case-studies.ts
- [ ] T061 GET /api/v1/projects/portfolio endpoint in src/api/routes/portfolio.ts
- [ ] T062 GET /api/v1/testimonials endpoint in src/api/routes/testimonials.ts
- [ ] T063 GET /api/v1/team endpoint in src/api/routes/team.ts
- [ ] T064 GET /api/v1/team/{id} endpoint in src/api/routes/team.ts
- [ ] T065 GET /api/v1/services endpoint in src/api/routes/services.ts
- [ ] T066 GET /api/v1/faq endpoint in src/api/routes/faq.ts
- [ ] T067 GET /api/v1/navigation/{type} endpoint in src/api/routes/navigation.ts
- [ ] T068 GET /api/v1/config endpoint in src/api/routes/config.ts
- [ ] T069 PUT /api/v1/config endpoint in src/api/routes/config.ts
- [ ] T070 GET /api/v1/search endpoint in src/api/routes/search.ts
- [ ] T071 GET /api/v1/helpers/featured endpoint in src/api/routes/helpers.ts
- [ ] T072 GET /api/v1/helpers/recent endpoint in src/api/routes/helpers.ts
- [ ] T073 GET /api/v1/helpers/category/{category} endpoint in src/api/routes/helpers.ts
- [ ] T074 GET /api/v1/stats/content endpoint in src/api/routes/stats.ts
- [ ] T075 GET /api/v1/rss/blog endpoint in src/api/routes/rss.ts
- [ ] T076 GET /api/v1/rss/case-studies endpoint in src/api/routes/rss.ts
- [ ] T077 GET /api/v1/rss/projects endpoint in src/api/routes/rss.ts

## Phase 3.4: Integration
- [ ] T078 Blog module implementation in src/modules/blog/
- [ ] T079 Case studies module implementation in src/modules/case-studies/
- [ ] T080 Projects module implementation in src/modules/projects/
- [ ] T081 Testimonials module implementation in src/modules/testimonials/
- [ ] T082 Team module implementation in src/modules/team/
- [ ] T083 Services module implementation in src/modules/services/
- [ ] T084 FAQ module implementation in src/modules/faq/
- [ ] T085 SvelteKit project template generation in src/templates/sveltekit/
- [ ] T086 Base website template with Tailwind CSS and Daisy UI in src/templates/base/
- [ ] T087 Blog module template in src/templates/modules/blog/
- [ ] T088 Case studies module template in src/templates/modules/case-studies/
- [ ] T089 Projects module template in src/templates/modules/projects/
- [ ] T090 Testimonials module template in src/templates/modules/testimonials/
- [ ] T091 Navigation template and components in src/templates/ui/navigation/
- [ ] T092 Data structure templates in src/templates/data/
- [ ] T093 API middleware for error handling and logging in src/api/middleware/
- [ ] T094 API rate limiting middleware in src/api/middleware/rate-limit.ts
- [ ] T095 API response formatting middleware in src/api/middleware/response.ts
- [ ] T096 File-based data storage service in src/services/storage.ts
- [ ] T097 Template rendering service in src/services/template.ts
- [ ] T098 Module management service in src/services/module.ts
- [ ] T099 Project configuration service in src/services/config.ts
- [ ] T100 Content management service in src/services/content.ts
- [ ] T101 Search indexing service in src/services/search.ts
- [ ] T102 RSS feed generation service in src/services/rss.ts

## Phase 3.5: Polish
- [ ] T103 [P] Unit tests for validation utilities in tests/unit/test_validation.test.ts
- [ ] T104 [P] Unit tests for file system utilities in tests/unit/test_filesystem.test.ts
- [ ] T105 [P] Unit tests for template engine in tests/unit/test_template.test.ts
- [ ] T106 [P] Unit tests for configuration management in tests/unit/test_config.test.ts
- [ ] T107 [P] Unit tests for CLI commands in tests/unit/test_cli_commands.test.ts
- [ ] T108 [P] Unit tests for API endpoints in tests/unit/test_api_endpoints.test.ts
- [ ] T109 [P] Unit tests for storage service in tests/unit/test_storage.test.ts
- [ ] T110 [P] Unit tests for module management in tests/unit/test_module_service.test.ts
- [ ] T111 [P] Unit tests for content management in tests/unit/test_content_service.test.ts
- [ ] T112 [P] Unit tests for search functionality in tests/unit/test_search.test.ts
- [ ] T113 [P] Unit tests for RSS generation in tests/unit/test_rss.test.ts
- [ ] T114 Performance test for CLI scaffolding (<30s) in tests/performance/test_scaffolding.test.ts
- [ ] T115 Performance test for API response times (<200ms) in tests/performance/test_api_response.test.ts
- [ ] T116 Performance test for build times in tests/performance/test_build_performance.test.ts
- [ ] T117 [P] E2E test for complete CLI workflow in tests/e2e/test_complete_workflow.test.ts
- [ ] T118 [P] E2E test for module installation in tests/e2e/test_module_installation.test.ts
- [ ] T119 [P] E2E test for content creation and management in tests/e2e/test_content_management.test.ts
- [ ] T120 [P] E2E test for website deployment workflow in tests/e2e/test_deployment.test.ts
- [ ] T121 Update CLI documentation and usage examples
- [ ] T122 Update API documentation with OpenAPI specification
- [ ] T123 Create quickstart documentation with step-by-step guide
- [ ] T124 Create troubleshooting guide and FAQ
- [ ] T125 Optimize bundle sizes and loading performance
- [ ] T126 Implement error handling and user feedback mechanisms
- [ ] T127 Add CLI progress indicators and loading states
- [ ] T128 Implement CLI rollback and recovery mechanisms
- [ ] T129 Add comprehensive logging and debugging support
- [ ] T130 Security audit and dependency vulnerability scanning

## Dependencies
- Tests (T004-T022) before implementation (T023-T102)
- Models (T023-T032) block services (T096-T102) and endpoints (T047-T077)
- CLI commands (T039-T046) depend on utilities (T035-T038)
- Templates (T085-T092) block module implementations (T078-T084)
- Implementation before polish (T103-T130)
- Ultractite configuration (T003) must be implemented before any code generation tasks

## Parallel Example
```
# Launch T004-T022 together (all contract and integration tests):
Task: "Contract test POST /api/v1/projects in tests/contract/test_projects_post.test.ts"
Task: "Contract test GET /api/v1/projects/{id} in tests/contract/test_projects_get.test.ts"
Task: "Contract test POST /api/v1/projects/{projectId}/modules in tests/contract/test_modules_post.test.ts"
Task: "Contract test GET /api/v1/blog/posts in tests/contract/test_blog_posts_get.test.ts"
Task: "Contract test POST /api/v1/blog/posts in tests/contract/test_blog_posts_post.test.ts"
Task: "Contract test GET /api/v1/case-studies in tests/contract/test_case_studies_get.test.ts"
Task: "Contract test GET /api/v1/projects/portfolio in tests/contract/test_portfolio_projects_get.test.ts"
Task: "Contract test GET /api/v1/testimonials in tests/contract/test_testimonials_get.test.ts"
Task: "Contract test GET /api/v1/team in tests/contract/test_team_get.test.ts"
Task: "Contract test GET /api/v1/services in tests/contract/test_services_get.test.ts"
Task: "Contract test GET /api/v1/faq in tests/contract/test_faq_get.test.ts"
Task: "Contract test GET /api/v1/navigation/{type} in tests/contract/test_navigation_get.test.ts"
Task: "Contract test GET /api/v1/config in tests/contract/test_config_get.test.ts"
Task: "Contract test GET /api/v1/search in tests/contract/test_search_get.test.ts"
Task: "Integration test CLI init command workflow in tests/integration/test_cli_init_workflow.test.ts"
Task: "Integration test CLI add module command in tests/integration/test_cli_add_module.test.ts"
Task: "Integration test CLI create content command in tests/integration/test_cli_create_content.test.ts"
Task: "Integration test website scaffolding with SvelteKit in tests/integration/test_sveltekit_scaffolding.test.ts"
Task: "Integration test module installation and rollback in tests/integration/test_module_installation.test.ts"

# Launch T023-T032 together (all entity models):
Task: "WebsiteProject entity model in src/types/models.ts"
Task: "Module entity model in src/types/models.ts"
Task: "BlogPost entity model in src/types/models.ts"
Task: "CaseStudy entity model in src/types/models.ts"
Task: "Project entity model in src/types/models.ts"
Task: "Testimonial entity model in src/types/models.ts"
Task: "TeamMember entity model in src/types/models.ts"
Task: "Service entity model in src/types/models.ts"
Task: "FAQItem entity model in src/types/models.ts"
Task: "NavigationItem entity model in src/types/models.ts"

# Launch T035-T038 together (utility functions):
Task: "Validation utilities and schemas in src/utils/validation.ts"
Task: "File system utilities in src/utils/filesystem.ts"
Task: "Template engine utilities in src/utils/template.ts"
Task: "Configuration management utilities in src/utils/config.ts"
```

## Notes
- [P] tasks = different files, no dependencies
- Verify tests fail before implementing
- Commit after each task
- Avoid: vague tasks, same file conflicts
- Ultractite must be configured for consistent linting across CLI and all generated websites

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Each contract file → contract test task [P]
   - Each endpoint → implementation task

2. **From Data Model**:
   - Each entity → model creation task [P]
   - Relationships → service layer tasks

3. **From User Stories**:
   - Each story → integration test [P]
   - Quickstart scenarios → validation tasks

4. **Ordering**:
   - Setup → Tests → Models → Services → Endpoints → Polish
   - Dependencies block parallel execution
   - Ultractite configuration must be completed before any code generation

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task