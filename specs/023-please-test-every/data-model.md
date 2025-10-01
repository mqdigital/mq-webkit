# Data Model: CLI Testing Framework

## Core Entities

### TestSession
Represents a complete testing session for CLI validation.

**Fields:**
- `sessionId`: string (unique identifier)
- `testProjectName`: string ("test-webkit-site")
- `startTime`: timestamp
- `endTime`: timestamp (optional)
- `status`: enum (pending, running, completed, failed)
- `testResults`: TestResult[] (array of command test results)

**Validation Rules:**
- sessionId must be unique
- testProjectName must be "test-webkit-site"
- status transitions must follow proper sequence
- endTime must be after startTime

### CommandResult
Stores the result of individual CLI command execution.

**Fields:**
- `commandId`: string (unique identifier)
- `command`: string (the CLI command executed)
- `args`: string[] (command arguments)
- `exitCode`: number (0 = success, non-zero = failure)
- `stdout`: string (command output)
- `stderr`: string (error output)
- `executionTime`: number (milliseconds)
- `timestamp`: timestamp
- `success`: boolean (derived from exitCode)
- `filesCreated`: string[] (list of files created by command)
- `filesModified`: string[] (list of files modified by command)

**Validation Rules:**
- command must be a valid WebKit CLI command
- exitCode must be non-negative
- executionTime must be positive
- success must match exitCode === 0
- file lists must contain valid file paths

### TestReport
Comprehensive validation output for the testing session.

**Fields:**
- `reportId`: string (unique identifier)
- `sessionId`: string (reference to TestSession)
- `generatedAt`: timestamp
- `summary`: TestSummary
- `commandResults`: CommandResult[]
- `validationResults`: ValidationResult[]
- `recommendations`: string[] (improvement suggestions)

### TestSummary
High-level summary of test results.

**Fields:**
- `totalCommands`: number
- `successfulCommands`: number
- `failedCommands`: number
- `successRate`: number (percentage)
- `totalExecutionTime`: number (milliseconds)
- `averageExecutionTime`: number (milliseconds)
- `filesCreated`: number
- `filesModified`: number

### ValidationResult
Individual validation check results.

**Fields:**
- `validationId`: string
- `type`: enum (file_exists, content_valid, structure_correct, build_successful)
- `target`: string (what was validated)
- `expected`: string (expected result)
- `actual`: string (actual result)
- `passed`: boolean
- `errorMessage`: string (optional, for failures)

## State Transitions

### TestSession States
```
pending → running → completed
         ↓
        failed
```

**Rules:**
- Cannot transition from completed/failed back to running
- Must go through running state before completed/failed

### Command Execution Flow
```
ready → executing → completed
        ↓
        failed
```

## Relationships

- TestSession 1→* CommandResult
- TestSession 1→1 TestReport
- TestReport 1→* ValidationResult
- CommandResult 1→* ValidationResult

## Data Integrity

### Constraints
- All timestamps must be valid ISO strings
- File paths must be relative to test project root
- Commands must be executed in dependency order
- Validation results must reference actual command outputs

### Business Rules
- A command can only be executed if its dependencies succeeded
- Failed commands must not prevent execution of independent commands
- Validation must check both command success and output correctness
- Reports must include all executed commands and their results

## Example Data Structure

```javascript
{
  "testSession": {
    "sessionId": "session_001",
    "testProjectName": "test-webkit-site",
    "startTime": "2025-09-24T10:00:00Z",
    "endTime": "2025-09-24T10:05:00Z",
    "status": "completed",
    "testResults": ["cmd_001", "cmd_002", ...]
  },
  "commandResults": [
    {
      "commandId": "cmd_001",
      "command": "webkit",
      "args": ["init", "test-webkit-site"],
      "exitCode": 0,
      "stdout": "Project created successfully...",
      "stderr": "",
      "executionTime": 1500,
      "timestamp": "2025-09-24T10:00:00Z",
      "success": true,
      "filesCreated": ["package.json", "src/"],
      "filesModified": []
    }
  ]
}
```