
# Implementation Plan: Comprehensive CLI Testing and Validation

**Branch**: `020-please-test-every` | **Date**: 2025-09-21 | **Spec**: [/specs/020-please-test-every/spec.md](/specs/020-please-test-every/spec.md)
**Input**: Feature specification from `/specs/020-please-test-every/spec.md`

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
This feature comprehensively tests every portion of the WebKit CLI to ensure 100% production readiness. Based on the specification, we need to test all core CLI commands (init, template, module, page, build), validate expected file structures, test module installation functionality, verify page creation with various options, test development server functionality, and ensure CLI-generated projects are fully functional and deployable. Any issues found will be fixed to ensure the CLI works as documented.

## Technical Context
**Language/Version**: Node.js 24+ (CLI), TypeScript 5+ (development)
**Primary Dependencies**: SvelteKit, Daisy UI, Tailwind CSS, Vite (no additional dependencies unless absolutely required)
**Storage**: File system (project templates, generated websites)
**Testing**: npm test, CLI validation framework, manual end-to-end testing
**Target Platform**: Command line interface (CLI) with cross-platform compatibility
**Project Type**: Single CLI tool with multiple templates and modules
**Performance Goals**: Fast project creation (<30s), efficient build processes, minimal resource usage
**Constraints**: No additional dependencies unless absolutely required; must align with current CLI stack (no Python); focus on fixes and functionality improvements
**Scale/Scope**: Test all CLI commands across all templates and modules; ensure production readiness

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Library-First Principle**: CLI tool can be structured as a library with individual command modules
**CLI Interface Principle**: Already follows text in/out protocol with stdin/args → stdout, errors → stderr
**Test-First Principle**: Comprehensive testing required before any fixes/implementations
**Integration Testing**: Focus on CLI command integration and cross-command validation
**Observability**: CLI provides structured output for debugging and validation
**Versioning**: Follows semantic versioning for CLI releases
**Simplicity**: No additional dependencies unless absolutely required

**Constitution Status**: PASS - Current approach aligns with constitutional principles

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

**Structure Decision**: Option 1 - Single project (CLI testing framework)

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
- Create comprehensive testing tasks for all CLI commands
- Each CLI command → dedicated test task [P]
- Each template → validation test task [P]
- Each module → installation and functionality test task [P]
- Integration testing tasks for cross-component validation
- Bug fix tasks for issues discovered during testing

**Ordering Strategy**:
- Test-first approach: Write tests before implementation
- CLI command order: Basic commands → complex commands
- Template testing: Base template → advanced templates
- Module testing: Individual modules → multiple module combinations
- Build validation: Development builds → production builds
- Error handling: Test valid scenarios → edge cases → error scenarios
- Mark [P] for parallel execution (independent test scenarios)

**Task Categories**:
1. **Environment Setup**: Test environment preparation
2. **Core CLI Testing**: Basic command functionality
3. **Template Testing**: All template creation and validation
4. **Module Testing**: Individual and combined module installation
5. **Page Creation Testing**: Page generation and functionality
6. **Build Process Testing**: Development and production builds
7. **Integration Testing**: Cross-component compatibility
8. **Error Handling Testing**: Invalid inputs and edge cases
9. **Performance Testing**: Command execution times and resource usage
10. **Documentation and Reporting**: Test results and issue documentation

**Estimated Output**: 40-50 numbered, ordered tasks in tasks.md covering all CLI functionality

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
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*
