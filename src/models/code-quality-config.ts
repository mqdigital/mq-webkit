import { z } from "zod";

/**
 * CodeQualityConfig represents the configuration for code quality tools and standards
 * in a WebKit project. This includes linting, formatting, testing, and other quality checks.
 */
export class CodeQualityConfig {
	public enabled: boolean;
	public linting: LintingConfig;
	public formatting: FormattingConfig;
	public testing: TestingConfig;
	public coverage: CoverageConfig;
	public security: SecurityConfig;
	public performance: PerformanceConfig;
	public accessibility: AccessibilityConfig;
	public documentation: DocumentationConfig;
	public standards: CodeStandardsConfig;
	public custom: Record<string, any>;

	/**
	 * Create a new CodeQualityConfig
	 * @param data Code quality config data
	 * @throws ValidationError if data is invalid
	 */
	constructor(data: CodeQualityConfigData) {
		const validatedData = CodeQualityConfigSchema.parse(data);

		this.enabled = validatedData.enabled;
		this.linting = validatedData.linting;
		this.formatting = validatedData.formatting;
		this.testing = validatedData.testing;
		this.coverage = validatedData.coverage;
		this.security = validatedData.security;
		this.performance = validatedData.performance;
		this.accessibility = validatedData.accessibility;
		this.documentation = validatedData.documentation;
		this.standards = validatedData.standards;
		this.custom = validatedData.custom || {};
	}

	/**
	 * Update code quality configuration
	 * @param updates Fields to update
	 * @returns Updated code quality config
	 */
	update(updates: Partial<CodeQualityConfigUpdateData>): CodeQualityConfig {
		const validatedUpdates = CodeQualityConfigUpdateSchema.parse(updates);

		if (validatedUpdates.enabled !== undefined)
			this.enabled = validatedUpdates.enabled;
		if (validatedUpdates.linting)
			this.linting = { ...this.linting, ...validatedUpdates.linting };
		if (validatedUpdates.formatting)
			this.formatting = { ...this.formatting, ...validatedUpdates.formatting };
		if (validatedUpdates.testing)
			this.testing = { ...this.testing, ...validatedUpdates.testing };
		if (validatedUpdates.coverage)
			this.coverage = { ...this.coverage, ...validatedUpdates.coverage };
		if (validatedUpdates.security)
			this.security = { ...this.security, ...validatedUpdates.security };
		if (validatedUpdates.performance)
			this.performance = {
				...this.performance,
				...validatedUpdates.performance,
			};
		if (validatedUpdates.accessibility)
			this.accessibility = {
				...this.accessibility,
				...validatedUpdates.accessibility,
			};
		if (validatedUpdates.documentation)
			this.documentation = {
				...this.documentation,
				...validatedUpdates.documentation,
			};
		if (validatedUpdates.standards)
			this.standards = { ...this.standards, ...validatedUpdates.standards };
		if (validatedUpdates.custom)
			this.custom = { ...this.custom, ...validatedUpdates.custom };

		return this;
	}

	/**
	 * Enable or disable code quality checks
	 * @param enabled Whether to enable code quality checks
	 * @returns Updated code quality config
	 */
	setEnabled(enabled: boolean): CodeQualityConfig {
		this.enabled = enabled;
		return this;
	}

	/**
	 * Update linting configuration
	 * @param config Linting configuration
	 * @returns Updated code quality config
	 */
	updateLinting(config: Partial<LintingConfig>): CodeQualityConfig {
		const validatedConfig = LintingConfigSchema.partial().parse(config);
		this.linting = { ...this.linting, ...validatedConfig };
		return this;
	}

	/**
	 * Update formatting configuration
	 * @param config Formatting configuration
	 * @returns Updated code quality config
	 */
	updateFormatting(config: Partial<FormattingConfig>): CodeQualityConfig {
		const validatedConfig = FormattingConfigSchema.partial().parse(config);
		this.formatting = { ...this.formatting, ...validatedConfig };
		return this;
	}

	/**
	 * Update testing configuration
	 * @param config Testing configuration
	 * @returns Updated code quality config
	 */
	updateTesting(config: Partial<TestingConfig>): CodeQualityConfig {
		const validatedConfig = TestingConfigSchema.partial().parse(config);
		this.testing = { ...this.testing, ...validatedConfig };
		return this;
	}

	/**
	 * Update coverage configuration
	 * @param config Coverage configuration
	 * @returns Updated code quality config
	 */
	updateCoverage(config: Partial<CoverageConfig>): CodeQualityConfig {
		const validatedConfig = CoverageConfigSchema.partial().parse(config);
		this.coverage = { ...this.coverage, ...validatedConfig };
		return this;
	}

	/**
	 * Update security configuration
	 * @param config Security configuration
	 * @returns Updated code quality config
	 */
	updateSecurity(config: Partial<SecurityConfig>): CodeQualityConfig {
		const validatedConfig = SecurityConfigSchema.partial().parse(config);
		this.security = { ...this.security, ...validatedConfig };
		return this;
	}

	/**
	 * Update performance configuration
	 * @param config Performance configuration
	 * @returns Updated code quality config
	 */
	updatePerformance(config: Partial<PerformanceConfig>): CodeQualityConfig {
		const validatedConfig = PerformanceConfigSchema.partial().parse(config);
		this.performance = { ...this.performance, ...validatedConfig };
		return this;
	}

	/**
	 * Update accessibility configuration
	 * @param config Accessibility configuration
	 * @returns Updated code quality config
	 */
	updateAccessibility(config: Partial<AccessibilityConfig>): CodeQualityConfig {
		const validatedConfig = AccessibilityConfigSchema.partial().parse(config);
		this.accessibility = { ...this.accessibility, ...validatedConfig };
		return this;
	}

	/**
	 * Update documentation configuration
	 * @param config Documentation configuration
	 * @returns Updated code quality config
	 */
	updateDocumentation(config: Partial<DocumentationConfig>): CodeQualityConfig {
		const validatedConfig = DocumentationConfigSchema.partial().parse(config);
		this.documentation = { ...this.documentation, ...validatedConfig };
		return this;
	}

	/**
	 * Update standards configuration
	 * @param config Standards configuration
	 * @returns Updated code quality config
	 */
	updateStandards(config: Partial<CodeStandardsConfig>): CodeQualityConfig {
		const validatedConfig = CodeStandardsConfigSchema.partial().parse(config);
		this.standards = { ...this.standards, ...validatedConfig };
		return this;
	}

	/**
	 * Get configuration summary
	 * @returns Configuration summary
	 */
	getSummary(): CodeQualityConfigSummary {
		return {
			enabled: this.enabled,
			lintingEnabled: this.linting.enabled,
			formattingEnabled: this.formatting.enabled,
			testingEnabled: this.testing.enabled,
			coverageEnabled: this.coverage.enabled,
			securityEnabled: this.security.enabled,
			performanceEnabled: this.performance.enabled,
			accessibilityEnabled: this.accessibility.enabled,
			documentationEnabled: this.documentation.enabled,
			standardsEnabled: this.standards.enabled,
			customConfigCount: Object.keys(this.custom).length,
		};
	}

	/**
	 * Check if all quality checks are enabled
	 * @returns True if all quality checks are enabled
	 */
	isFullyEnabled(): boolean {
		return (
			this.enabled &&
			this.linting.enabled &&
			this.formatting.enabled &&
			this.testing.enabled &&
			this.coverage.enabled &&
			this.security.enabled &&
			this.performance.enabled &&
			this.accessibility.enabled &&
			this.documentation.enabled &&
			this.standards.enabled
		);
	}

	/**
	 * Get enabled quality checks
	 * @returns List of enabled quality checks
	 */
	getEnabledChecks(): string[] {
		const checks: string[] = [];

		if (this.enabled) {
			if (this.linting.enabled) checks.push("linting");
			if (this.formatting.enabled) checks.push("formatting");
			if (this.testing.enabled) checks.push("testing");
			if (this.coverage.enabled) checks.push("coverage");
			if (this.security.enabled) checks.push("security");
			if (this.performance.enabled) checks.push("performance");
			if (this.accessibility.enabled) checks.push("accessibility");
			if (this.documentation.enabled) checks.push("documentation");
			if (this.standards.enabled) checks.push("standards");
		}

		return checks;
	}

	/**
	 * Convert code quality config to JSON
	 * @returns JSON representation
	 */
	toJSON(): CodeQualityConfigJSON {
		return {
			enabled: this.enabled,
			linting: this.linting,
			formatting: this.formatting,
			testing: this.testing,
			coverage: this.coverage,
			security: this.security,
			performance: this.performance,
			accessibility: this.accessibility,
			documentation: this.documentation,
			standards: this.standards,
			custom: this.custom,
		};
	}

	/**
	 * Create code quality config from JSON
	 * @param json JSON representation
	 * @returns CodeQualityConfig instance
	 */
	static fromJSON(json: CodeQualityConfigJSON): CodeQualityConfig {
		return new CodeQualityConfig(json);
	}
}

// Type definitions
export interface CodeQualityConfigData {
	enabled: boolean;
	linting: LintingConfig;
	formatting: FormattingConfig;
	testing: TestingConfig;
	coverage: CoverageConfig;
	security: SecurityConfig;
	performance: PerformanceConfig;
	accessibility: AccessibilityConfig;
	documentation: DocumentationConfig;
	standards: CodeStandardsConfig;
	custom?: Record<string, any>;
}

export interface CodeQualityConfigUpdateData {
	enabled?: boolean;
	linting?: Partial<LintingConfig>;
	formatting?: Partial<FormattingConfig>;
	testing?: Partial<TestingConfig>;
	coverage?: Partial<CoverageConfig>;
	security?: Partial<SecurityConfig>;
	performance?: Partial<PerformanceConfig>;
	accessibility?: Partial<AccessibilityConfig>;
	documentation?: Partial<DocumentationConfig>;
	standards?: Partial<CodeStandardsConfig>;
	custom?: Record<string, any>;
}

export interface CodeQualityConfigJSON {
	enabled: boolean;
	linting: LintingConfig;
	formatting: FormattingConfig;
	testing: TestingConfig;
	coverage: CoverageConfig;
	security: SecurityConfig;
	performance: PerformanceConfig;
	accessibility: AccessibilityConfig;
	documentation: DocumentationConfig;
	standards: CodeStandardsConfig;
	custom: Record<string, any>;
}

export interface CodeQualityConfigSummary {
	enabled: boolean;
	lintingEnabled: boolean;
	formattingEnabled: boolean;
	testingEnabled: boolean;
	coverageEnabled: boolean;
	securityEnabled: boolean;
	performanceEnabled: boolean;
	accessibilityEnabled: boolean;
	documentationEnabled: boolean;
	standardsEnabled: boolean;
	customConfigCount: number;
}

export interface LintingConfig {
	enabled: boolean;
	tool: LintingTool;
	rules: Record<string, any>;
	fixOnSave: boolean;
	ignorePatterns: string[];
	severity: LintingSeverity;
}

export interface FormattingConfig {
	enabled: boolean;
	tool: FormattingTool;
	rules: Record<string, any>;
	formatOnSave: boolean;
	ignorePatterns: string[];
}

export interface TestingConfig {
	enabled: boolean;
	framework: TestingFramework;
	runner: TestRunner;
	environment: TestEnvironment;
	setupFiles: string[];
	coverageTool?: string;
}

export interface CoverageConfig {
	enabled: boolean;
	threshold: CoverageThreshold;
	reporters: CoverageReporter[];
	excludePatterns: string[];
	includePatterns: string[];
}

export interface SecurityConfig {
	enabled: boolean;
	tool: SecurityTool;
	rules: Record<string, any>;
	scanOnCommit: boolean;
	ignorePatterns: string[];
}

export interface PerformanceConfig {
	enabled: boolean;
	tool: PerformanceTool;
	thresholds: PerformanceThresholds;
	analyzeOnBuild: boolean;
}

export interface AccessibilityConfig {
	enabled: boolean;
	tool: AccessibilityTool;
	standards: AccessibilityStandard[];
	checkOnBuild: boolean;
	ignorePatterns: string[];
}

export interface DocumentationConfig {
	enabled: boolean;
	tool: DocumentationTool;
	standard: DocumentationStandard;
	generateOnBuild: boolean;
	outputDir: string;
}

export interface CodeStandardsConfig {
	enabled: boolean;
	standard: CodeStandard;
	enforceNaming: boolean;
	enforceStructure: boolean;
	customRules: Record<string, any>;
}

export interface CoverageThreshold {
	statements: number;
	branches: number;
	functions: number;
	lines: number;
}

export interface PerformanceThresholds {
	loadTime: number;
	bundleSize: number;
	requestCount: number;
}

export enum LintingTool {
	ESLINT = "eslint",
	TSLINT = "tslint",
	JSHINT = "jshint",
	FLAKE8 = "flake8",
	PYLINT = "pylint",
	RUBOCOP = "rubocop",
}

export enum FormattingTool {
	ULTRACITE = "ultracite",
	PRETTIER = "prettier",
	BLACK = "black",
	CLANG_FORMAT = "clang-format",
	GOFMT = "gofmt",
}

export enum TestingFramework {
	JEST = "jest",
	VITEST = "vitest",
	MOCHA = "mocha",
	JASMINE = "jasmine",
	PYTEST = "pytest",
	RSPEC = "rspec",
}

export enum TestRunner {
	NPM = "npm",
	BUN = "bun",
	YARN = "yarn",
	PNPM = "pnpm",
}

export enum TestEnvironment {
	NODE = "node",
	JSDOM = "jsdom",
	HAPPY_DOM = "happy-dom",
	PUPPETEER = "puppeteer",
	PLAYWRIGHT = "playwright",
}

export enum SecurityTool {
	SNYK = "snyk",
	AUDITJS = "auditjs",
	NPM_AUDIT = "npm-audit",
	YARN_AUDIT = "yarn-audit",
	OWASP = "owasp",
}

export enum PerformanceTool {
	LIGHTHOUSE = "lighthouse",
	WEBPACK_BUNDLE_ANALYZER = "webpack-bundle-analyzer",
	ROLLUP_VISUALIZER = "rollup-visualizer",
}

export enum AccessibilityTool {
	AXE = "axe",
	WAVE = "wave",
	PA11Y = "pa11y",
	LIGHTHOUSE = "lighthouse",
}

export enum DocumentationTool {
	TYPCOGEN = "typedoc",
	JSDOC = "jsdoc",
	SWAGGER = "swagger",
	OPENAPI = "openapi",
}

export enum DocumentationStandard {
	JSDOC = "jsdoc",
	TSDOC = "tsdoc",
	REDOC = "redoc",
	SWAGGER = "swagger",
}

export enum AccessibilityStandard {
	WCAG_2_1_AA = "wcag-2.1-aa",
	WCAG_2_1_AAA = "wcag-2.1-aaa",
	SECTION_508 = "section-508",
	ARIA = "aria",
}

export enum CodeStandard {
	AIRBNB = "airbnb",
	GOOGLE = "google",
	STANDARD = "standard",
	CUSTOM = "custom",
}

export enum LintingSeverity {
	ERROR = "error",
	WARNING = "warning",
	OFF = "off",
}

export type CoverageReporter =
	| "text"
	| "lcov"
	| "html"
	| "clover"
	| "json"
	| "teamcity";

// Zod schemas
const CoverageThresholdSchema = z.object({
	statements: z.number().min(0).max(100),
	branches: z.number().min(0).max(100),
	functions: z.number().min(0).max(100),
	lines: z.number().min(0).max(100),
});

const PerformanceThresholdsSchema = z.object({
	loadTime: z.number().min(0),
	bundleSize: z.number().min(0),
	requestCount: z.number().min(0),
});

const LintingConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(LintingTool),
	rules: z.record(z.any()),
	fixOnSave: z.boolean(),
	ignorePatterns: z.array(z.string()),
	severity: z.nativeEnum(LintingSeverity),
});

const FormattingConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(FormattingTool),
	rules: z.record(z.any()),
	formatOnSave: z.boolean(),
	ignorePatterns: z.array(z.string()),
});

const TestingConfigSchema = z.object({
	enabled: z.boolean(),
	framework: z.nativeEnum(TestingFramework),
	runner: z.nativeEnum(TestRunner),
	environment: z.nativeEnum(TestEnvironment),
	setupFiles: z.array(z.string()),
	coverageTool: z.string().optional(),
});

const CoverageConfigSchema = z.object({
	enabled: z.boolean(),
	threshold: CoverageThresholdSchema,
	reporters: z.array(
		z.enum(["text", "lcov", "html", "clover", "json", "teamcity"]),
	),
	excludePatterns: z.array(z.string()),
	includePatterns: z.array(z.string()),
});

const SecurityConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(SecurityTool),
	rules: z.record(z.any()),
	scanOnCommit: z.boolean(),
	ignorePatterns: z.array(z.string()),
});

const PerformanceConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(PerformanceTool),
	thresholds: PerformanceThresholdsSchema,
	analyzeOnBuild: z.boolean(),
});

const AccessibilityConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(AccessibilityTool),
	standards: z.array(z.nativeEnum(AccessibilityStandard)),
	checkOnBuild: z.boolean(),
	ignorePatterns: z.array(z.string()),
});

const DocumentationConfigSchema = z.object({
	enabled: z.boolean(),
	tool: z.nativeEnum(DocumentationTool),
	standard: z.nativeEnum(DocumentationStandard),
	generateOnBuild: z.boolean(),
	outputDir: z.string().min(1, "Output directory is required"),
});

const CodeStandardsConfigSchema = z.object({
	enabled: z.boolean(),
	standard: z.nativeEnum(CodeStandard),
	enforceNaming: z.boolean(),
	enforceStructure: z.boolean(),
	customRules: z.record(z.any()),
});

const CodeQualityConfigSchema = z.object({
	enabled: z.boolean(),
	linting: LintingConfigSchema,
	formatting: FormattingConfigSchema,
	testing: TestingConfigSchema,
	coverage: CoverageConfigSchema,
	security: SecurityConfigSchema,
	performance: PerformanceConfigSchema,
	accessibility: AccessibilityConfigSchema,
	documentation: DocumentationConfigSchema,
	standards: CodeStandardsConfigSchema,
	custom: z.record(z.any()).optional(),
});

const CodeQualityConfigUpdateSchema = z.object({
	enabled: z.boolean().optional(),
	linting: LintingConfigSchema.partial().optional(),
	formatting: FormattingConfigSchema.partial().optional(),
	testing: TestingConfigSchema.partial().optional(),
	coverage: CoverageConfigSchema.partial().optional(),
	security: SecurityConfigSchema.partial().optional(),
	performance: PerformanceConfigSchema.partial().optional(),
	accessibility: AccessibilityConfigSchema.partial().optional(),
	documentation: DocumentationConfigSchema.partial().optional(),
	standards: CodeStandardsConfigSchema.partial().optional(),
	custom: z.record(z.any()).optional(),
});

// Error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}
