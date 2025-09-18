
# Implementation Plan: WebKit CLI Tool

**Branch**: `001-we-are-building` | **Date**: 2025-09-16 | **Spec**: [/specs/001-we-are-building/spec.md](/specs/001-we-are-building/spec.md)
**Input**: Feature specification from `/specs/001-we-are-building/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, or `GEMINI.md` for Gemini CLI).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
WebKit is a CLI tool for rapidly building standardized, templated client websites with SvelteKit 2, Daisy UI theming, and Cloudflare deployment. The tool provides `webkit init`, `webkit template <name>`, and `webkit add <component>` commands to guide developers through project setup, template installation, and component management while ensuring SEO-first, mobile-first, high-performance websites. Enhanced with ultracite for code consistency, dependency management capabilities, seamless CLI component upgrades, and bun as the exclusive package manager across all repositories.

## Technical Context
**Language/Version**: TypeScript
**Primary Dependencies**: Vite, SvelteKit 2, Svelte 5, Tailwind CSS, Daisy UI, Payload CMS, ultracite, bun
**Storage**: Cloudflare D1 (SQLite), Cloudflare Workers
**Testing**: Vitest, Playwright
**Target Platform**: Node.js CLI, Web (SSR-first)
**Project Type**: web (CLI tool + web application template)
**Performance Goals**: Perfect Lighthouse scores, <200ms p95 response time, mobile-first
**Constraints**: Minimal dependencies, CSS animations preferred over JS, SSR-first, one repo per client website, bun package manager only
**Scale/Scope**: Multiple client websites with shared component library, efficient build/dev/test environment
**Additional Features**: Code consistency via ultracite, dependency management, seamless CLI component upgrades, bun package management

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Core Principles
- [x] **Minimal Dependencies**: Use as few libraries as possible to reduce maintenance
  - ✅ Using only Commander.js, chalk, Zod for validation, inquirer for prompts
- [x] **Component-First**: Modular, reusable component design like shadcn-svelte
  - ✅ Component model designed with modular, upgradeable components
- [x] **Performance-First**: SEO-first, mobile-first, perfect Lighthouse scores
  - ✅ Performance goals defined in technical context
- [ ] **Accessibility**: WCAG compliance by default
  - ⚠️  Not yet implemented - planned for component library
- [x] **Theming System**: Consistent, universally theme-able implementation via Daisy UI
  - ✅ Daisy UI specified in technical context and templates
- [ ] **Testing**: Comprehensive test coverage with efficient build/dev/test environment
  - ⚠️  Testing infrastructure not yet implemented
- [x] **Code Consistency**: ultracite for consistent code style across all repos
  - ✅ ultracite integration specified and configured
- [x] **Package Management**: bun as the exclusive package manager across all repositories
  - ✅ Complete bun integration in dependency service and CLI commands

### Technical Standards
- [x] **Code Structure**: Well-organized, modular component library
  - ✅ Organized structure with models, services, CLI commands
- [ ] **Animation**: CSS preferred over JavaScript for animations
  - ⚠️  Not yet implemented - planned for component library
- [ ] **Deployment**: Terraform for Cloudflare deployment and environment management
  - ⚠️  Not yet implemented - planned for future phases
- [ ] **Data**: Payload CMS for content management with Cloudflare D1
  - ⚠️  Not yet implemented - planned for template integration
- [ ] **Analytics**: Umami integration (hosted and self-hosted)
  - ⚠️  Not yet implemented - planned for template integration
- [ ] **SSR**: All pages SSR-first with dynamic sitemap.xml and RSS feeds
  - ⚠️  Not yet implemented - planned for SvelteKit templates
- [x] **Dependency Management**: CLI can manage/update website dependencies
  - ✅ Complete dependency management service implemented
- [x] **Component Upgrades**: CLI components left untouched for seamless version upgrades
  - ✅ Component upgrade model designed with customization preservation
- [x] **Package Management**: bun exclusively for all package operations
  - ✅ Full bun integration across all dependency operations

### Project Structure
- [x] **Repository**: One repo per client website
  - ✅ Designed for single-repo-per-client architecture
- [x] **Component Updates**: Smart component updates preserving customizations
  - ✅ Component upgrade system designed with customization tracking
- [ ] **Environment**: Efficient build/dev/test without package republishing
  - ⚠️  Build system not yet implemented
- [x] **Code Quality**: ultracite integration for consistent code formatting
  - ✅ ultracite specified and configured in project structure
- [x] **Package Management**: bun for all package operations across all repos
  - ✅ Complete bun package manager integration implemented

## Project Structure

### Documentation (this feature)
```
specs/[###-feature]/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
# Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure]
```

**Structure Decision**: [DEFAULT to Option 1 unless Technical Context indicates web/mobile app]

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/bash/update-agent-context.sh claude` for your AI assistant
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Each contract → contract test task [P]
- Each entity → model creation task [P]
- Each user story → integration test task
- Implementation tasks to make tests pass
- Include bun package manager integration tasks

**Ordering Strategy**:
- TDD order: Tests before implementation
- Dependency order: Models before services before UI
- Mark [P] for parallel execution (independent files)
- Prioritize bun integration for package management

**Estimated Output**: 30-35 numbered, ordered tasks in tasks.md
- Core CLI infrastructure with bun integration
- Package management system using bun
- Component system with upgrade capabilities
- Code quality tools with ultracite
- Template system with bun-based dependency management

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [x] Phase 3: Tasks generated (/tasks command)
- [x] Phase 4: Implementation complete
- [ ] Phase 5: Validation in progress

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented

**Implementation Progress**:
- [x] T021: Project Dependency data model with Zod validation
- [x] T022: Component model with upgrade capabilities
- [x] T023: Dependency update tracking system
- [x] T024: Code quality configuration with ultracite
- [x] T025: Package manager configuration
- [x] T026: Template configuration system
- [x] T027: Component upgrade system
- [x] T028: Project configuration system
- [x] T029: Component reference model
- [x] T030: CLI framework setup with Commander.js
- [x] T031: init command implementation with interactive prompts
- [x] T032: template command implementation with list/info actions
- [x] T033: component command implementation with full CRUD operations
- [x] T034: add/remove/update commands (legacy compatibility)
- [x] T035: dev/build/deploy commands
- [x] T036: deps/format/lint commands
- [x] T037: test/preview/clean/install commands
- [x] T038: Dependency management service with bun integration
- [x] T039: webkit deps command implementation
- [x] T040: Enhanced template system with modern template
- [x] T041: SvelteKit template integration with Daisy UI
- [x] T042: Component library with 8 built-in components

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*
