// Enhanced CLI types for non-interactive mode and page builder functionality

export interface CommandParameter {
  id: string;
  name: string;
  description: string;
  type: 'string' | 'number' | 'boolean' | 'select';
  required: boolean;
  defaultValue?: any;
  validation?: ValidationRule[];
  options?: string[];
  interactivePrompt?: string;
  commandLineFlag?: string;
}

export interface ValidationRule {
  type: 'required' | 'minLength' | 'maxLength' | 'pattern' | 'min' | 'max' | 'custom';
  value?: any;
  message: string;
}

export interface PageDefinition {
  name: string;
  title: string;
  description?: string;
  components: ComponentOrder[];
  metadata: PageMetadata;
  createdAt: Date;
  updatedAt: Date;
}

export interface PageMetadata {
  author?: string;
  template?: string;
  route?: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface ComponentOrder {
  id: string;
  name: string;
  type: string;
  order: number;
  config: ComponentConfig;
  sectionId?: string;
}

export interface ComponentConfig {
  title?: string;
  subtitle?: string;
  content?: string;
  styling?: ComponentStyling;
  data?: ComponentData;
  [key: string]: any;
}

export interface ComponentStyling {
  theme?: string;
  colors?: Record<string, string>;
  spacing?: string;
  layout?: string;
}

export interface ComponentData {
  [key: string]: any;
}

export interface InteractiveSession {
  id: string;
  command: string;
  startTime: Date;
  parameters: SessionParameter[];
  currentStep: number;
  completed: boolean;
  cancelled: boolean;
}

export interface SessionParameter {
  parameterId: string;
  value: any;
  collectedAt: Date;
  method: 'interactive' | 'command-line' | 'default';
}

export interface NonInteractiveCommand {
  command: string;
  parameters: CommandParameterValue[];
  executionMode: 'strict' | 'fallback';
  timeout?: number;
}

export interface CommandParameterValue {
  parameterId: string;
  value: any;
  source: 'flag' | 'env' | 'config';
}

export interface ComponentSelection {
  sessionId: string;
  componentId: string;
  order: number;
  configuration: ComponentConfig;
  confirmed: boolean;
  timestamp: Date;
}

export interface DestructiveOperationWarning {
  operationId: string;
  operationType: 'page-overwrite' | 'component-replace' | 'file-delete';
  targetPath: string;
  riskLevel: 'low' | 'medium' | 'high';
  warningMessage: string;
  confirmationRequired: boolean;
  backupPath?: string;
  timestamp: Date;
}

export interface CLICommandResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export interface PageBuilderOptions {
  pageName: string;
  nonInteractive?: boolean;
  components?: string[];
  title?: string;
  description?: string;
  force?: boolean;
}