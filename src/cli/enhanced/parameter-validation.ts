import { z } from "zod";

/**
 * CLIParameter represents a CLI parameter with validation rules
 */
export class CLIParameter {
	public name: string;
	public type: ParameterType;
	public description: string;
	public required: boolean;
	public defaultValue?: any;
	public choices?: string[];
	public min?: number;
	public max?: number;
	public pattern?: string;
	public validator?: ParameterValidator;

	/**
	 * Create a new CLIParameter
	 * @param param Parameter configuration
	 */
	constructor(param: CLIParameterConfig) {
		const validatedParam = CLIParameterSchema.parse(param);

		this.name = validatedParam.name;
		this.type = validatedParam.type;
		this.description = validatedParam.description;
		this.required = validatedParam.required;
		this.defaultValue = validatedParam.defaultValue;
		this.choices = validatedParam.choices;
		this.min = validatedParam.min;
		this.max = validatedParam.max;
		this.pattern = validatedParam.pattern;
		this.validator = validatedParam.validator;
	}

	/**
	 * Validate a parameter value
	 * @param value Value to validate
	 * @returns Validation result
	 */
	validate(value: any): ParameterValidationResult {
		const errors: ParameterValidationError[] = [];

		// Check if required and present
		if (this.required && (value === undefined || value === null || value === '')) {
			errors.push({
				type: 'required',
				message: `${this.name} is required`,
				suggestion: `Please provide a value for ${this.name}`
			});
			return { isValid: false, errors };
		}

		// Use default value if not provided
		if (value === undefined || value === null || value === '') {
			if (this.defaultValue !== undefined) {
				return { isValid: true, errors: [], normalizedValue: this.defaultValue };
			}
			return { isValid: true, errors: [] };
		}

		// Type validation
		const typeErrors = this.validateType(value);
		errors.push(...typeErrors);

		if (errors.length > 0) {
			return { isValid: false, errors };
		}

		// Type-specific validation
		const normalizedValue = this.normalizeValue(value);
		const specificErrors = this.validateSpecificRules(normalizedValue);
		errors.push(...specificErrors);

		// Custom validator
		if (this.validator) {
			const customErrors = this.validator(normalizedValue);
			errors.push(...customErrors);
		}

		return {
			isValid: errors.length === 0,
			errors,
			normalizedValue
		};
	}

	/**
	 * Validate parameter type
	 * @param value Value to validate
	 * @returns Type validation errors
	 */
	private validateType(value: any): ParameterValidationError[] {
		const errors: ParameterValidationError[] = [];

		switch (this.type) {
			case 'string':
				if (typeof value !== 'string') {
					errors.push({
						type: 'type',
						message: `${this.name} must be a string`,
						suggestion: 'Please provide a string value'
					});
				}
				break;
			case 'number':
				if (typeof value !== 'number' && isNaN(Number(value))) {
					errors.push({
						type: 'type',
						message: `${this.name} must be a number`,
						suggestion: 'Please provide a numeric value'
					});
				}
				break;
			case 'boolean':
				if (typeof value !== 'boolean' && !this.isBooleanString(value)) {
					errors.push({
						type: 'type',
						message: `${this.name} must be a boolean`,
						suggestion: 'Please provide true or false'
					});
				}
				break;
			case 'array':
				if (!Array.isArray(value) && typeof value === 'string') {
					try {
						JSON.parse(value);
					} catch {
						errors.push({
							type: 'type',
							message: `${this.name} must be an array`,
							suggestion: 'Please provide an array or JSON array string'
						});
					}
				} else if (!Array.isArray(value)) {
					errors.push({
						type: 'type',
						message: `${this.name} must be an array`,
						suggestion: 'Please provide an array'
					});
				}
				break;
		}

		return errors;
	}

	/**
	 * Validate type-specific rules
	 * @param value Normalized value to validate
	 * @returns Specific validation errors
	 */
	private validateSpecificRules(value: any): ParameterValidationError[] {
		const errors: ParameterValidationError[] = [];

		// Choices validation
		if (this.choices && this.choices.length > 0) {
			if (!this.choices.includes(value)) {
				errors.push({
					type: 'choices',
					message: `${this.name} must be one of: ${this.choices.join(', ')}`,
					suggestion: `Valid options are: ${this.choices.join(', ')}`
				});
			}
		}

		// Min/Max validation for numbers
		if (this.type === 'number' && typeof value === 'number') {
			if (this.min !== undefined && value < this.min) {
				errors.push({
					type: 'min',
					message: `${this.name} must be at least ${this.min}`,
					suggestion: `Please provide a value >= ${this.min}`
				});
			}
			if (this.max !== undefined && value > this.max) {
				errors.push({
					type: 'max',
					message: `${this.name} must be at most ${this.max}`,
					suggestion: `Please provide a value <= ${this.max}`
				});
			}
		}

		// String length validation
		if (this.type === 'string' && typeof value === 'string') {
			if (this.min !== undefined && value.length < this.min) {
				errors.push({
					type: 'min_length',
					message: `${this.name} must be at least ${this.min} characters`,
					suggestion: `Please provide a value with at least ${this.min} characters`
				});
			}
			if (this.max !== undefined && value.length > this.max) {
				errors.push({
					type: 'max_length',
					message: `${this.name} must be at most ${this.max} characters`,
					suggestion: `Please provide a value with at most ${this.max} characters`
				});
			}
		}

		// Pattern validation for strings
		if (this.pattern && this.type === 'string' && typeof value === 'string') {
			const regex = new RegExp(this.pattern);
			if (!regex.test(value)) {
				errors.push({
					type: 'pattern',
					message: `${this.name} does not match required pattern`,
					suggestion: `Please provide a value matching pattern: ${this.pattern}`
				});
			}
		}

		// Array length validation
		if (this.type === 'array' && Array.isArray(value)) {
			if (this.min !== undefined && value.length < this.min) {
				errors.push({
					type: 'min_items',
					message: `${this.name} must have at least ${this.min} items`,
					suggestion: `Please provide at least ${this.min} items`
				});
			}
			if (this.max !== undefined && value.length > this.max) {
				errors.push({
					type: 'max_items',
					message: `${this.name} must have at most ${this.max} items`,
					suggestion: `Please provide at most ${this.max} items`
				});
			}
		}

		return errors;
	}

	/**
	 * Normalize value based on type
	 * @param value Value to normalize
	 * @returns Normalized value
	 */
	private normalizeValue(value: any): any {
		switch (this.type) {
			case 'number':
				return Number(value);
			case 'boolean':
				return this.isBooleanString(value) ? this.parseBoolean(value) : Boolean(value);
			case 'array':
				if (typeof value === 'string') {
					try {
						return JSON.parse(value);
					} catch {
						return value.split(',').map(item => item.trim());
					}
				}
				return value;
			default:
				return value;
		}
	}

	/**
	 * Check if value is a boolean string
	 * @param value Value to check
	 * @returns True if value is a boolean string
	 */
	private isBooleanString(value: any): boolean {
		return typeof value === 'string' && ['true', 'false', 'yes', 'no', '1', '0'].includes(value.toLowerCase());
	}

	/**
	 * Parse boolean string
	 * @param value String to parse
	 * @returns Parsed boolean value
	 */
	private parseBoolean(value: string): boolean {
		const trueValues = ['true', 'yes', '1'];
		return trueValues.includes(value.toLowerCase());
	}

	/**
	 * Get parameter help text
	 * @returns Formatted help text
	 */
	getHelpText(): string {
		let help = `${this.name}: ${this.description}`;

		if (this.required) {
			help += ' (required)';
		} else if (this.defaultValue !== undefined) {
			help += ` (default: ${this.defaultValue})`;
		}

		if (this.choices && this.choices.length > 0) {
			help += ` [choices: ${this.choices.join(', ')}]`;
		}

		if (this.type === 'number' && (this.min !== undefined || this.max !== undefined)) {
			const range = [];
			if (this.min !== undefined) range.push(`min: ${this.min}`);
			if (this.max !== undefined) range.push(`max: ${this.max}`);
			help += ` [${range.join(', ')}]`;
		}

		return help;
	}

	/**
	 * Convert to JSON
	 * @returns JSON representation
	 */
	toJSON(): CLIParameterConfig {
		return {
			name: this.name,
			type: this.type,
			description: this.description,
			required: this.required,
			defaultValue: this.defaultValue,
			choices: this.choices,
			min: this.min,
			max: this.max,
			pattern: this.pattern,
			validator: this.validator
		};
	}

	/**
	 * Create from JSON
	 * @param json JSON representation
	 * @returns CLIParameter instance
	 */
	static fromJSON(json: CLIParameterConfig): CLIParameter {
		return new CLIParameter(json);
	}
}

/**
 * CLIParameterValidator manages validation for multiple CLI parameters
 */
export class CLIParameterValidator {
	private parameters: Map<string, CLIParameter>;

	constructor() {
		this.parameters = new Map();
	}

	/**
	 * Add a parameter to validate
	 * @param parameter Parameter to add
	 */
	addParameter(parameter: CLIParameter): void {
		this.parameters.set(parameter.name, parameter);
	}

	/**
	 * Add multiple parameters
	 * @param params Parameters to add
	 */
	addParameters(params: CLIParameterConfig[]): void {
		params.forEach(param => {
			this.addParameter(new CLIParameter(param));
		});
	}

	/**
	 * Remove a parameter
	 * @param name Parameter name to remove
	 */
	removeParameter(name: string): void {
		this.parameters.delete(name);
	}

	/**
	 * Get a parameter by name
	 * @param name Parameter name
	 * @returns Parameter or undefined
	 */
	getParameter(name: string): CLIParameter | undefined {
		return this.parameters.get(name);
	}

	/**
	 * Validate all parameters
	 * @param values Parameter values to validate
	 * @returns Validation result for all parameters
	 */
	validate(values: Record<string, any>): ParameterValidationResult {
		const errors: ParameterValidationError[] = [];
		const normalizedValues: Record<string, any> = {};
		const parameterResults: Record<string, ParameterValidationResult> = {};

		// Validate each parameter
		for (const [name, parameter] of this.parameters.entries()) {
			const result = parameter.validate(values[name]);
			parameterResults[name] = result;

			if (!result.isValid) {
				errors.push(...result.errors);
			}

			if (result.normalizedValue !== undefined) {
				normalizedValues[name] = result.normalizedValue;
			}
		}

		// Check for unknown parameters
		const unknownParams = Object.keys(values).filter(name => !this.parameters.has(name));
		if (unknownParams.length > 0) {
			errors.push({
				type: 'unknown',
				message: `Unknown parameters: ${unknownParams.join(', ')}`,
				suggestion: `Valid parameters are: ${Array.from(this.parameters.keys()).join(', ')}`
			});
		}

		return {
			isValid: errors.length === 0,
			errors,
			normalizedValues,
			parameterResults
		};
	}

	/**
	 * Get help text for all parameters
	 * @returns Formatted help text
	 */
	getHelpText(): string {
		const helpLines: string[] = [];

		for (const parameter of this.parameters.values()) {
			helpLines.push(parameter.getHelpText());
		}

		return helpLines.join('\n');
	}

	/**
	 * Get required parameters
	 * @returns List of required parameter names
	 */
	getRequiredParameters(): string[] {
		return Array.from(this.parameters.values())
			.filter(param => param.required)
			.map(param => param.name);
	}

	/**
	 * Get optional parameters
	 * @returns List of optional parameter names
	 */
	getOptionalParameters(): string[] {
		return Array.from(this.parameters.values())
			.filter(param => !param.required)
			.map(param => param.name);
	}
}

// Type definitions
export type ParameterType = 'string' | 'number' | 'boolean' | 'array';

export interface CLIParameterConfig {
	name: string;
	type: ParameterType;
	description: string;
	required: boolean;
	defaultValue?: any;
	choices?: string[];
	min?: number;
	max?: number;
	pattern?: string;
	validator?: ParameterValidator;
}

export type ParameterValidator = (value: any) => ParameterValidationError[];

export interface ParameterValidationResult {
	isValid: boolean;
	errors: ParameterValidationError[];
	normalizedValue?: any;
	normalizedValues?: Record<string, any>;
	parameterResults?: Record<string, ParameterValidationResult>;
}

export interface ParameterValidationError {
	type: 'required' | 'type' | 'choices' | 'min' | 'max' | 'min_length' | 'max_length' | 'pattern' | 'min_items' | 'max_items' | 'unknown';
	message: string;
	suggestion: string;
}

// Zod schemas
const CLIParameterSchema = z.object({
	name: z.string().min(1, "Parameter name is required"),
	type: z.enum(['string', 'number', 'boolean', 'array']),
	description: z.string().min(1, "Parameter description is required"),
	required: z.boolean(),
	defaultValue: z.any().optional(),
	choices: z.array(z.string()).optional(),
	min: z.number().optional(),
	max: z.number().optional(),
	pattern: z.string().optional(),
	validator: z.function().optional(),
});

// Export error class
export class ValidationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ValidationError";
	}
}