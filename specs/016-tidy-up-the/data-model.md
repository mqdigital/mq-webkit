# Data Model: Codebase Cleanup

## Core Entities

### 1. CleanupCandidate
Represents a file or folder identified for removal.

**Properties:**
- `path`: string - Absolute file system path
- `name`: string - File/folder name
- `type`: 'file' | 'folder' - File system type
- `category`: CleanupCategory - Category of cleanup candidate
- `riskLevel`: RiskLevel - Assessment of removal risk
- `justification`: string - Reason for cleanup consideration

### 2. ReferenceInfo
Tracks relationships between files to prevent breaking dependencies.

**Properties:**
- `sourceFile`: string - File that contains the reference
- `targetFile`: string - File being referenced
- `referenceType`: ReferenceType - Type of reference (import, require, etc.)

## Enums

### CleanupCategory
- `DUPLICATE_FILE` - Duplicate or backup files
- `TEMPORARY_FILE` - Temporary or test artifacts
- `OBSOLETE_CODE` - Deprecated implementations
- `BUILD_ARTIFACT` - Generated build files
- `DOCUMENTATION` - Outdated documentation
- `CONFIGURATION` - Unused configuration files

### CleanupStatus
- `IDENTIFIED` - Found as potential cleanup candidate
- `ANALYZED` - Reference analysis completed
- `VALIDATED` - Safety validation completed
- `BACKED_UP` - Backup created before removal
- `REMOVED` - Successfully removed
- `SKIPPED` - Skipped due to risk assessment
- `ERROR` - Error occurred during processing

### RiskLevel
- `LOW` - Safe to remove, no critical dependencies
- `MEDIUM` - Some dependencies, requires validation
- `HIGH` - Critical dependencies, removal risky
- `CRITICAL` - Core functionality, do not remove

### CleanupAction
- `ANALYZE` - Analyze file for references
- `BACKUP` - Create backup before removal
- `REMOVE` - Remove file from filesystem
- `ARCHIVE` - Move to archive location
- `SKIP` - Skip removal
- `VALIDATE` - Validate system after removal

### ReferenceType
- `IMPORT` - ES6 import statement
- `REQUIRE` - CommonJS require
- `CONFIG` - Configuration file reference
- `TEMPLATE` - Template reference
- `CLI_ARGUMENT` - Command line argument reference

## Validation Rules

### File Validation
1. **Reference Check**: File must not be referenced by active files
2. **Git Status Check**: File should not be tracked by git (unless marked for deletion)
3. **Core Functionality Check**: File must not be part of core CLI operations
4. **Test Validation**: All tests must pass after removal

### Session Validation
1. **Pre-cleanup Snapshot**: System state must be captured before cleanup
2. **Incremental Validation**: Validate after each removal operation
3. **Final Validation**: Complete system validation after session
4. **Rollback Capability**: Must be able to rollback all changes

## State Transitions

### CleanupCandidate Lifecycle
```
IDENTIFIED → ANALYZED → VALIDATED → BACKED_UP → REMOVED
                                    ↓
                                 SKIPPED
```

### CleanupSession Lifecycle
```
PLANNED → ACTIVE → COMPLETED
           ↓
        FAILED → ROLLED_BACK
```

## Relationships

### Entity Relationships
- **CleanupSession** 1:n **CleanupOperation**
- **CleanupOperation** 1:1 **CleanupCandidate**
- **CleanupCandidate** 1:n **ReferenceInfo**
- **File** 1:n **ReferenceInfo** (as source)
- **File** 1:n **ReferenceInfo** (as target)

## Data Storage

### File Format
- JSON format for all data persistence
- Schema validation using Zod
- Compression for large datasets
- Versioning for audit trail

### Storage Locations
- `./cleanup-data/sessions/` - Session data
- `./cleanup-data/backups/` - File backups
- `./cleanup-data/logs/` - Operation logs
- `./cleanup-data/references/` - Reference maps

## Performance Considerations

### Indexing Strategy
- Path-based indexing for fast lookups
- Category-based indexing for batch operations
- Timestamp indexing for historical analysis

### Caching Strategy
- Reference map caching for performance
- Session state caching for recovery
- Validation result caching for efficiency

---

**Data Model Complete**: Ready for contract generation and implementation planning.