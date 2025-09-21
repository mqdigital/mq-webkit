# Data Model: CLI Enhancement with Non-Interactive Options and Page Builder

## Core Entities

### 1. Command Parameter
Represents a configurable option that can be set via command line or interactive prompt.

```typescript
interface CommandParameter {
  id: string;                    // Unique parameter identifier
  name: string;                  // Display name for prompts
  description: string;           // Parameter description
  type: 'string' | 'number' | 'boolean' | 'select';
  required: boolean;             // Whether parameter is required
  defaultValue?: any;           // Default value if not provided
  validation?: ValidationRule[]; // Validation rules
  options?: string[];           // Available options for 'select' type
  interactivePrompt?: string;    // Prompt text for interactive mode
  commandLineFlag?: string;     // Command line flag (e.g., '--theme')
}
```

**Validation Rules**:
- Required field validation
- Type validation (string, number, boolean)
- Option validation (for select type)
- Custom validation functions

### 2. Page Definition
Represents a website page with a name and ordered list of components.

```typescript
interface PageDefinition {
  name: string;                 // Page/route name (e.g., 'about', 'contact')
  title: string;               // Page title
  description?: string;         // Page description
  components: ComponentOrder[]; // Ordered list of components
  metadata: PageMetadata;       // Additional page information
  createdAt: Date;              // Creation timestamp
  updatedAt: Date;              // Last modification timestamp
}
```

**Page Metadata**:
```typescript
interface PageMetadata {
  author?: string;              // Page author
  template?: string;            // Base template used
  route?: string;               // Actual route path
  seoTitle?: string;            // SEO title
  seoDescription?: string;      // SEO description
}
```

### 3. Component Order
Represents a component's position and configuration within a page.

```typescript
interface ComponentOrder {
  id: string;                   // Component identifier
  name: string;                 // Component display name
  type: string;                 // Component type (e.g., 'hero', 'card', 'form')
  order: number;                // Position in page (0-based)
  config: ComponentConfig;      // Component-specific configuration
  sectionId?: string;           // Optional section identifier
}
```

**Component Configuration**:
```typescript
interface ComponentConfig {
  // Dynamic configuration based on component type
  [key: string]: any;

  // Common configuration fields
  title?: string;
  subtitle?: string;
  content?: string;
  styling?: ComponentStyling;
  data?: ComponentData;
}
```

### 4. Interactive Session
Represents a stateful CLI interaction with the user.

```typescript
interface InteractiveSession {
  id: string;                   // Session identifier
  command: string;              // Command being executed
  startTime: Date;              // Session start time
  parameters: SessionParameter[]; // Parameters collected during session
  currentStep: number;          // Current step in multi-step process
  completed: boolean;           // Whether session is completed
  cancelled: boolean;           // Whether session was cancelled
}
```

**Session Parameter**:
```typescript
interface SessionParameter {
  parameterId: string;          // Reference to CommandParameter
  value: any;                   // Collected value
  collectedAt: Date;            // When value was collected
  method: 'interactive' | 'command-line' | 'default'; // How value was obtained
}
```

### 5. Non-Interactive Command
Represents a CLI execution with all parameters pre-defined.

```typescript
interface NonInteractiveCommand {
  command: string;              // Command to execute
  parameters: CommandParameterValue[]; // Pre-defined parameter values
  executionMode: 'strict' | 'fallback'; // How to handle missing parameters
  timeout?: number;             // Optional timeout in milliseconds
}
```

**Command Parameter Value**:
```typescript
interface CommandParameterValue {
  parameterId: string;          // Reference to CommandParameter
  value: any;                   // Parameter value
  source: 'flag' | 'env' | 'config'; // How value was provided
}
```

### 6. Component Selection
Represents a user's choice of component to add to a page during building.

```typescript
interface ComponentSelection {
  sessionId: string;            // Interactive session identifier
  componentId: string;          // Selected component identifier
  order: number;                // Selection order
  configuration: ComponentConfig; // Component configuration
  confirmed: boolean;           // Whether selection is confirmed
  timestamp: Date;              // Selection timestamp
}
```

### 7. Destructive Operation Warning
Represents a warning for operations that modify existing content.

```typescript
interface DestructiveOperationWarning {
  operationId: string;          // Unique operation identifier
  operationType: 'page-overwrite' | 'component-replace' | 'file-delete';
  targetPath: string;           // File or resource being modified
  riskLevel: 'low' | 'medium' | 'high'; // Risk assessment
  warningMessage: string;       // Warning to display to user
  confirmationRequired: boolean; // Whether user confirmation is required
  backupPath?: string;          // Path where backup will be created
  timestamp: Date;              // Warning creation timestamp
}
```

## Relationships

### Command → Parameters
- One Command has many CommandParameters
- CommandParameters belong to one Command

### Page → Components
- One PageDefinition has many ComponentOrders
- ComponentOrders belong to one PageDefinition

### Session → Parameters
- One InteractiveSession has many SessionParameters
- SessionParameters belong to one InteractiveSession

### Selection → Session
- Many ComponentSelections belong to one InteractiveSession
- ComponentSelection references one Component

### Warning → Operation
- One DestructiveOperationWarning relates to one operation
- Warnings are generated before destructive operations

## State Transitions

### Interactive Session States
1. **Created** → **In Progress** (first parameter collection)
2. **In Progress** → **Completed** (all parameters collected)
3. **In Progress** → **Cancelled** (user interruption)
4. **Any State** → **Error** (exception occurred)

### Component Selection States
1. **Selected** → **Configured** (component options set)
2. **Configured** → **Confirmed** (user confirms selection)
3. **Any State** → **Cancelled** (user cancels selection)

### Page Builder States
1. **Initialized** → **Component Selection** (first component added)
2. **Component Selection** → **More Components** (loop continues)
3. **More Components** → **Complete** (user selects first option to exit)
4. **Component Selection** → **Cancelled** (user cancels operation)

## Validation Rules

### Parameter Validation
- Required parameters must have values
- Type checking for all parameter values
- Option validation for select-type parameters
- Custom validation functions must pass

### Page Validation
- Page name must be unique within project
- Page name must follow URL-friendly format
- Component orders must be sequential (no gaps)
- Component configurations must match component type

### Component Validation
- Component must exist in component registry
- Component configuration must be valid for component type
- Component order must be unique within page

## Data Storage

### Configuration Files
- `webkit.config.json` - Project configuration
- `components.json` - Component registry
- `pages.json` - Page definitions and component orders

### Session Storage
- Temporary storage for active interactive sessions
- Backup storage for destructive operations
- Log storage for command execution history