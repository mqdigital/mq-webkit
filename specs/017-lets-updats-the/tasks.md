# Tasks: CLI Documentation Update

**Input**: Design documents from `/specs/017-lets-updats-the/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/, quickstart.md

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
   → Setup: backup, verification, safety checks
   → Tests: documentation validation, link checking
   → Core: file removal, documentation creation
   → Integration: cross-references, CLI validation
   → Polish: quality checks, final validation
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Safety before cleanup (backup first)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have validation?
   → All required documentation files created?
   → All scattered files removed?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Documentation project**: `docs/` at repository root
- **Source files**: Various locations throughout project root
- **Preserved files**: `specs/`, `.specify/`, `.claude/` directories

## Phase 3.1: Setup & Safety
- [ ] T001 Create backup branch and commit current state
- [ ] T002 Verify CLI functionality before documentation changes
- [ ] T003 [P] Create comprehensive file inventory of scattered documentation

## Phase 3.2: File Removal (Safety First)
- [ ] T004 [P] Remove test artifacts (test-coverage-*.md, performance-summary.md)
- [ ] T005 [P] Remove validation reports (dependency-validation-fix-summary.md)
- [ ] T006 [P] Remove component README files from src/lib/components/ui/*/
- [ ] T007 Verify all removals and check for broken references

## Phase 3.3: Documentation Structure Creation
- [ ] T008 Create docs/ directory structure with required files
- [ ] T009 [P] Create docs/README.md with navigation index
- [ ] T010 [P] Create docs/CLI-GUIDE.md with CLI usage instructions
- [ ] T011 [P] Create docs/PROJECT-STRUCTURE.md with codebase overview
- [ ] T012 [P] Create docs/COMMANDS.md with complete command reference
- [ ] T013 [P] Create docs/QUICKSTART.md with getting started tutorial
- [ ] T014 [P] Create docs/MODULES.md with module installation guide

## Phase 3.4: Enhanced Documentation Creation
- [ ] T015 [P] Create docs/TEMPLATES.md with project templates reference
- [ ] T016 [P] Create docs/CONFIGURATION.md with configuration options
- [ ] T017 [P] Create docs/TROUBLESHOOTING.md with common issues
- [ ] T018 [P] Create docs/ADVANCED.md with advanced usage patterns
- [ ] T019 Document blog module installation and configuration
- [ ] T020 Document CLI command examples with practical use cases

## Phase 3.5: Integration & Cross-References
- [ ] T021 Add cross-references between documentation files
- [ ] T022 Verify all CLI commands from specs/015 are documented
- [ ] T023 Test all command examples for accuracy
- [ ] T024 Ensure blog module installation is clearly explained
- [ ] T025 Verify website scaffolding process is documented

## Phase 3.6: Validation & Quality Assurance
- [ ] T026 [P] Test all documentation links for broken references
- [ ] T027 [P] Validate markdown formatting and consistency
- [ ] T028 [P] Test documentation examples against actual CLI
- [ ] T029 Verify documentation follows contract requirements
- [ ] T030 Check documentation completeness against success criteria

## Phase 3.7: Final Polish & Deployment
- [ ] T031 Optimize documentation for search and navigation
- [ ] T032 Add version information and last updated dates
- [ ] T033 Final verification of all requirements from spec
- [ ] T034 Commit changes and create documentation release tag
- [ ] T035 Validate that users can follow quickstart successfully

## Dependencies
- Setup (T001-T003) before any file removal (T004-T007)
- File removal (T004-T007) before documentation creation (T008-T025)
- Documentation creation (T008-T025) before validation (T026-T030)
- Validation (T026-T030) before final polish (T031-T035)

## Parallel Example
```
# Launch T004-T007 together (safe file removal):
Task: "Remove test artifacts (test-coverage-*.md, performance-summary.md)"
Task: "Remove validation reports (dependency-validation-fix-summary.md)"
Task: "Remove component README files from src/lib/components/ui/*/"

# Launch T009-T014 together (core documentation creation):
Task: "Create docs/README.md with navigation index"
Task: "Create docs/CLI-GUIDE.md with CLI usage instructions"
Task: "Create docs/PROJECT-STRUCTURE.md with codebase overview"
Task: "Create docs/COMMANDS.md with complete command reference"
Task: "Create docs/QUICKSTART.md with getting started tutorial"
Task: "Create docs/MODULES.md with module installation guide"

# Launch T026-T030 together (validation tasks):
Task: "Test all documentation links for broken references"
Task: "Validate markdown formatting and consistency"
Task: "Test documentation examples against actual CLI"
Task: "Verify documentation follows contract requirements"
Task: "Check documentation completeness against success criteria"
```

## Notes
- [P] tasks = different files, no dependencies
- Always backup before removal operations
- Verify CLI functionality after changes
- Test all examples against actual CLI commands
- Follow documentation contract requirements strictly

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Documentation contract → validation tasks [P]
   - File removal contract → cleanup tasks [P]

2. **From Data Model**:
   - DocumentationFile entity → file creation tasks [P]
   - CLICommand entity → command documentation tasks
   - Module entity → module documentation tasks

3. **From User Stories**:
   - Documentation usability → integration validation [P]
   - Quickstart scenarios → end-to-end testing tasks

4. **Ordering**:
   - Safety → Cleanup → Creation → Validation → Polish
   - Dependencies block parallel execution

## Validation Checklist
*GATE: Checked by main() before returning*

- [ ] All contract requirements have validation tasks
- [ ] All required documentation files have creation tasks
- [ ] Safety tasks come before destructive operations
- [ ] Parallel tasks truly independent
- [ ] Each task specifies exact file path
- [ ] No task modifies same file as another [P] task

## Success Criteria Verification
- [ ] 90%+ reduction in scattered documentation files
- [ ] All required docs/ files created per contract
- [ ] CLI commands fully documented with examples
- [ ] Blog module installation clearly documented
- [ ] Quickstart guide enables website creation
- [ ] All links and references working
- [ ] Documentation meets quality standards