import { readFile, writeFile, exists, ensureDirectory, joinPath } from './filesystem'
import { randomUUID } from 'node:crypto'

export interface TemplateVariable {
	name: string
	value: any
	required?: boolean
	default?: any
	description?: string
}

export interface TemplateConfig {
	name: string
	description: string
	version: string
	variables: TemplateVariable[]
	files: TemplateFile[]
	dependencies?: string[]
	postInstall?: string[]
}

export interface TemplateFile {
	source: string
	destination: string
	encoding?: string
	process?: boolean
}

export interface TemplateContext {
	variables: Record<string, any>
	projectName?: string
	author?: string
	email?: string
	date?: Date
	uuid?: string
	[key: string]: any
}

export interface TemplateEngine {
	render(template: string, context: TemplateContext): string
	renderFile(templatePath: string, context: TemplateContext): string
}

/**
 * Simple template engine that supports {{variable}} syntax
 */
export class SimpleTemplateEngine implements TemplateEngine {
	private variableRegex = /\{\{([^}]+)\}\}/g

	/**
	 * Render a template string with context variables
	 */
	render(template: string, context: TemplateContext): string {
		return template.replace(this.variableRegex, (match, varName) => {
			const trimmedName = varName.trim()

			// Handle nested properties like user.name
			const value = this.getNestedValue(context, trimmedName)

			if (value === undefined || value === null) {
				return match // Return original if not found
			}

			return String(value)
		})
	}

	/**
	 * Render a template file with context variables
	 */
	renderFile(templatePath: string, context: TemplateContext): string {
		if (!exists(templatePath)) {
			throw new Error(`Template file not found: ${templatePath}`)
		}

		const template = readFile(templatePath)
		return this.render(template, context)
	}

	/**
	 * Get nested property value from context
	 */
	private getNestedValue(obj: any, path: string): any {
		return path.split('.').reduce((current, key) => {
			return current && current[key] !== undefined ? current[key] : undefined
		}, obj)
	}
}

/**
 * Load template configuration from a file
 */
export function loadTemplateConfig(configPath: string): TemplateConfig {
	if (!exists(configPath)) {
		throw new Error(`Template config not found: ${configPath}`)
	}

	const content = readFile(configPath)
	return JSON.parse(content)
}

/**
 * Validate template configuration
 */
export function validateTemplateConfig(config: TemplateConfig): string[] {
	const errors: string[] = []

	if (!config.name || typeof config.name !== 'string') {
		errors.push('Template name is required and must be a string')
	}

	if (!config.files || !Array.isArray(config.files) || config.files.length === 0) {
		errors.push('Template must have at least one file')
	}

	// Validate variables
	if (config.variables) {
		for (const variable of config.variables) {
			if (!variable.name || typeof variable.name !== 'string') {
				errors.push(`Variable name is required: ${JSON.stringify(variable)}`)
			}
		}
	}

	// Validate files
	for (const file of config.files) {
		if (!file.source || typeof file.source !== 'string') {
			errors.push(`File source is required: ${JSON.stringify(file)}`)
		}
		if (!file.destination || typeof file.destination !== 'string') {
			errors.push(`File destination is required: ${JSON.stringify(file)}`)
		}
	}

	return errors
}

/**
 * Generate template context with default values
 */
export function createTemplateContext(
	variables: Record<string, any>,
	additionalContext: Partial<TemplateContext> = {}
): TemplateContext {
	return {
		variables,
		projectName: variables.projectName || 'My Project',
		author: variables.author || 'Anonymous',
		email: variables.email || '',
		date: new Date(),
		uuid: randomUUID(),
		...additionalContext
	}
}

/**
 * Apply template variables to a template file
 */
export function applyTemplate(
	templateConfig: TemplateConfig,
	context: TemplateContext,
	outputDir: string,
	templateDir: string
): void {
	const engine = new SimpleTemplateEngine()

	// Ensure output directory exists
	ensureDirectory(outputDir)

	// Process each file
	for (const file of templateConfig.files) {
		const sourcePath = joinPath(templateDir, file.source)
		const destinationPath = joinPath(outputDir, file.destination)

		if (!exists(sourcePath)) {
			console.warn(`Template file not found: ${sourcePath}`)
			continue
		}

		// Read source file
		let content = readFile(sourcePath)

		// Apply template variables if processing is enabled
		if (file.process !== false) {
			content = engine.render(content, context)
		}

		// Write to destination
		const destDir = joinPath(outputDir, file.destination.split('/').slice(0, -1).join('/'))
		ensureDirectory(destDir)
		writeFile(destinationPath, content)
	}
}

/**
 * Get template variables from user input
 */
export function getTemplateVariables(config: TemplateConfig): Record<string, any> {
	const variables: Record<string, any> = {}

	for (const variable of config.variables) {
		// In a real CLI, this would prompt the user
		// For now, we'll use defaults or empty values
		variables[variable.name] = variable.default || ''
	}

	return variables
}

/**
 * Create a simple template configuration
 */
export function createTemplateConfig(
	name: string,
	description: string,
	files: TemplateFile[],
	variables: TemplateVariable[] = []
): TemplateConfig {
	return {
		name,
		description,
		version: '1.0.0',
		variables,
		files
	}
}

/**
 * List available templates in a directory
 */
export function listTemplates(templatesDir: string): TemplateConfig[] {
	if (!exists(templatesDir)) {
		return []
	}

	// In a real implementation, this would scan for template.json files
	// For now, return empty array
	return []
}

/**
 * Copy template files without processing variables
 */
export function copyTemplateFiles(
	sourceDir: string,
	destinationDir: string,
	filter?: (filePath: string) => boolean
): void {
	// Implementation would recursively copy files from source to destination
	// For now, this is a placeholder
}

/**
 * Generate project structure from template
 */
export function generateProjectStructure(
	templateConfig: TemplateConfig,
	outputDir: string,
	templateDir: string,
	context: TemplateContext
): void {
	console.log(`Generating project from template: ${templateConfig.name}`)

	// Apply template
	applyTemplate(templateConfig, context, outputDir, templateDir)

	// Run post-install commands if any
	if (templateConfig.postInstall) {
		for (const command of templateConfig.postInstall) {
			console.log(`Running post-install command: ${command}`)
			// In a real implementation, this would execute the command
		}
	}

	console.log(`Project generated successfully in: ${outputDir}`)
}

/**
 * Template validation helpers
 */
export const TemplateHelpers = {
	/**
	 * Validate project name
	 */
	isValidProjectName(name: string): boolean {
		return /^[a-zA-Z0-9-_]+$/.test(name) && name.length > 0
	},

	/**
	 * Validate email address
	 */
	isValidEmail(email: string): boolean {
		return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
	},

	/**
	 * Validate URL
	 */
	isValidUrl(url: string): boolean {
		try {
			new URL(url)
			return true
		} catch {
			return false
		}
	},

	/**
	 * Sanitize string for filename
	 */
	sanitizeFilename(name: string): string {
		return name.replace(/[^a-zA-Z0-9-_]/g, '_')
	},

	/**
	 * Format date as YYYY-MM-DD
	 */
	formatDate(date: Date): string {
		return date.toISOString().split('T')[0]
	},

	/**
	 * Generate kebab-case from string
	 */
	toKebabCase(str: string): string {
		return str
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/(^-|-$)/g, '')
	},

	/**
	 * Generate PascalCase from string
	 */
	toPascalCase(str: string): string {
		return str
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, ' ')
			.replace(/(^|\s)\w/g, (match) => match.toUpperCase())
			.replace(/\s+/g, '')
	}
}