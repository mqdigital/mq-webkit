export interface DataTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default data structure
	 */
	defaultStructure: {
		/**
		 * Enable versioning
		 */
		enableVersioning: boolean

		/**
		 * Enable timestamps
		 */
		enableTimestamps: boolean

		/**
		 * Enable soft deletes
		 */
		enableSoftDeletes: boolean

		/**
		 * Enable relationships
		 */
		enableRelationships: boolean

		/**
		 * Enable metadata
		 */
		enableMetadata: boolean

		/**
		 * Enable validation
		 */
		enableValidation: boolean

		/**
		 * Enable indexing
		 */
		enableIndexing: boolean

		/**
		 * Enable caching
		 */
		enableCaching: boolean

		/**
		 * Enable backups
		 */
		enableBackups: boolean

		/**
		 * Enable encryption
		 */
		enableEncryption: boolean

		/**
		 * Enable compression
		 */
		enableCompression: boolean

		/**
		 * Enable auditing
		 */
		enableAuditing: boolean
	}

	/**
	 * Data type templates
	 */
	dataTypeTemplates: {
		/**
		 * Blog post template
		 */
		blogPost: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Case study template
		 */
		caseStudy: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Project template
		 */
		project: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Testimonial template
		 */
		testimonial: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Team member template
		 */
		teamMember: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Service template
		 */
		service: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * FAQ template
		 */
		faq: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * User template
		 */
		user: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Category template
		 */
		category: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Tag template
		 */
		tag: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Media template
		 */
		media: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Comment template
		 */
		comment: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}

		/**
		 * Settings template
		 */
		settings: {
			enabled: boolean
			fields: string[]
			relationships: string[]
			indexes: string[]
			validations: any[]
		}
	}

	/**
	 * Database schema template
	 */
	databaseSchema: {
		/**
		 * Database type
		 */
		type: 'postgresql' | 'mysql' | 'sqlite' | 'mongodb' | 'file-based'

		/**
		 * Enable migrations
		 */
		enableMigrations: boolean

		/**
		 * Enable seeds
		 */
		enableSeeds: boolean

		/**
		 * Enable foreign keys
		 */
		enableForeignKeys: boolean

		/**
		 * Enable constraints
		 */
		enableConstraints: boolean

		/**
		 * Enable triggers
		 */
		enableTriggers: boolean

		/**
		 * Enable views
		 */
		enableViews: boolean

		/**
		 * Enable procedures
		 */
		enableProcedures: boolean
	}

	/**
	 * API schema template
	 */
	apiSchema: {
		/**
		 * API version
		 */
		version: string

		/**
		 * Base URL
		 */
		baseUrl: string

		/**
		 * Enable OpenAPI/Swagger
		 */
		enableOpenAPI: boolean

		/**
		 * Enable GraphQL
		 */
		enableGraphQL: boolean

		/**
		 * Enable REST API
		 */
		enableREST: boolean

		/**
		 * Enable authentication
		 */
		enableAuthentication: boolean

		/**
		 * Enable authorization
		 */
		enableAuthorization: boolean

		/**
		 * Enable rate limiting
		 */
		enableRateLimiting: boolean

		/**
		 * Enable caching
		 */
		enableCaching: boolean

		/**
		 * Enable validation
		 */
		enableValidation: boolean

		/**
		 * Enable documentation
		 */
		enableDocumentation: boolean
	}

	/**
	 * File structure template
	 */
	fileStructure: {
		/**
		 * Base directory
		 */
		baseDir: string

		/**
		 * Data directory
		 */
		dataDir: string

		/**
		 * Media directory
		 */
		mediaDir: string

		/**
		 * Cache directory
		 */
		cacheDir: string

		/**
		 * Backup directory
		 */
		backupDir: string

		/**
		 * Log directory
		 */
		logDir: string

		/**
		 * Temp directory
		 */
		tempDir: string

		/**
		 * Config directory
		 */
		configDir: string

		/**
		 * Enable version control
		 */
		enableVersionControl: boolean

		/**
		 * Enable file monitoring
		 */
		enableFileMonitoring: boolean

		/**
		 * Enable file compression
		 */
		enableFileCompression: boolean

		/**
		 * Enable file encryption
		 */
		enableFileEncryption: boolean

		/**
		 * Enable file backups
		 */
		enableFileBackups: boolean
	}
}

export interface DataTemplateOptions {
	/**
	 * Template name
	 */
	name: string

	/**
	 * Template description
	 */
	description?: string

	/**
	 * Output path
	 */
	path?: string

	/**
	 * Data types to include
	 */
	dataTypes?: ('blogPost' | 'caseStudy' | 'project' | 'testimonial' | 'teamMember' | 'service' | 'faq' | 'user' | 'category' | 'tag' | 'media' | 'comment' | 'settings')[]

	/**
	 * Include database schema
	 */
	includeDatabaseSchema?: boolean

	/**
	 * Include API schema
	 */
	includeAPISchema?: boolean

	/**
	 * Include file structure
	 */
	includeFileStructure?: boolean

	/**
	 * Include versioning
	 */
	includeVersioning?: boolean

	/**
	 * Include timestamps
	 */
	includeTimestamps?: boolean

	/**
	 * Include soft deletes
	 */
	includeSoftDeletes?: boolean

	/**
	 * Include relationships
	 */
	includeRelationships?: boolean

	/**
	 * Include metadata
	 */
	includeMetadata?: boolean

	/**
	 * Include validation
	 */
	includeValidation?: boolean

	/**
	 * Include indexing
	 */
	includeIndexing?: boolean

	/**
	 * Include caching
	 */
	includeCaching?: boolean

	/**
	 * Include backups
	 */
	includeBackups?: boolean

	/**
	 * Include encryption
	 */
	includeEncryption?: boolean

	/**
	 * Include compression
	 */
	includeCompression?: boolean

	/**
	 * Include auditing
	 */
	includeAuditing?: boolean

	/**
	 * Database type
	 */
	databaseType?: 'postgresql' | 'mysql' | 'sqlite' | 'mongodb' | 'file-based'

	/**
	 * API version
	 */
	apiVersion?: string

	/**
	 * Base URL
	 */
	baseUrl?: string

	/**
	 * Custom configuration
	 */
	config?: Partial<DataTemplateConfig>
}

export interface GeneratedDataTemplate {
	/**
	 * Success status
	 */
	success: boolean

	/**
	 * Message
	 */
	message: string

	/**
	 * Template path
	 */
	templatePath: string

	/**
	 * Generated files
	 */
	files: string[]

	/**
	 * Template configuration
	 */
	config: DataTemplateConfig
}