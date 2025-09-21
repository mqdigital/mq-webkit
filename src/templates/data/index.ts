import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { DataTemplateConfig, DataTemplateOptions, GeneratedDataTemplate } from './types.js'

export class DataTemplateGenerator {
	private config: DataTemplateConfig

	constructor(config?: Partial<DataTemplateConfig>) {
		this.config = {
			version: '1.0.0',
			defaultStructure: {
				enableVersioning: true,
				enableTimestamps: true,
				enableSoftDeletes: true,
				enableRelationships: true,
				enableMetadata: true,
				enableValidation: true,
				enableIndexing: true,
				enableCaching: true,
				enableBackups: true,
				enableEncryption: true,
				enableCompression: true,
				enableAuditing: true
			},
			dataTypeTemplates: {
				blogPost: {
					enabled: true,
					fields: ['id', 'title', 'slug', 'content', 'excerpt', 'featuredImage', 'authorId', 'status', 'publishedAt', 'createdAt', 'updatedAt'],
					relationships: ['author', 'categories', 'tags', 'comments'],
					indexes: ['id', 'slug', 'authorId', 'status', 'publishedAt'],
					validations: [
						{ field: 'title', rules: ['required', 'min:3', 'max:200'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] },
						{ field: 'content', rules: ['required', 'min:10'] },
						{ field: 'status', rules: ['required', 'in:draft,published,archived'] }
					]
				},
				caseStudy: {
					enabled: true,
					fields: ['id', 'title', 'slug', 'client', 'industry', 'overview', 'challenge', 'solution', 'results', 'featuredImage', 'status', 'publishedAt', 'createdAt', 'updatedAt'],
					relationships: ['categories', 'tags', 'technologies', 'testimonials'],
					indexes: ['id', 'slug', 'client', 'industry', 'status', 'publishedAt'],
					validations: [
						{ field: 'title', rules: ['required', 'min:3', 'max:200'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] },
						{ field: 'client', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'overview', rules: ['required', 'min:10'] }
					]
				},
				project: {
					enabled: true,
					fields: ['id', 'title', 'slug', 'client', 'description', 'startDate', 'endDate', 'budget', 'status', 'featuredImage', 'createdAt', 'updatedAt'],
					relationships: ['categories', 'tags', 'technologies', 'teamMembers', 'milestones', 'tasks'],
					indexes: ['id', 'slug', 'client', 'status', 'startDate', 'endDate'],
					validations: [
						{ field: 'title', rules: ['required', 'min:3', 'max:200'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] },
						{ field: 'client', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'status', rules: ['required', 'in:planning,in-progress,completed,on-hold,cancelled'] }
					]
				},
				testimonial: {
					enabled: true,
					fields: ['id', 'author', 'content', 'rating', 'position', 'company', 'avatar', 'featured', 'verified', 'createdAt', 'updatedAt'],
					relationships: ['services'],
					indexes: ['id', 'author', 'rating', 'featured', 'verified', 'createdAt'],
					validations: [
						{ field: 'author', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'content', rules: ['required', 'min:10'] },
						{ field: 'rating', rules: ['required', 'numeric', 'min:1', 'max:5'] }
					]
				},
				teamMember: {
					enabled: true,
					fields: ['id', 'name', 'slug', 'title', 'bio', 'avatar', 'email', 'phone', 'socialLinks', 'order', 'active', 'createdAt', 'updatedAt'],
					relationships: ['projects', 'services'],
					indexes: ['id', 'slug', 'name', 'email', 'active', 'order'],
					validations: [
						{ field: 'name', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] },
						{ field: 'email', rules: ['required', 'email', 'unique'] },
						{ field: 'title', rules: ['required', 'min:2', 'max:100'] }
					]
				},
				service: {
					enabled: true,
					fields: ['id', 'title', 'slug', 'description', 'shortDescription', 'icon', 'featured', 'order', 'createdAt', 'updatedAt'],
					relationships: ['categories', 'pricing', 'features', 'testimonials', 'projects', 'teamMembers'],
					indexes: ['id', 'slug', 'title', 'featured', 'order'],
					validations: [
						{ field: 'title', rules: ['required', 'min:3', 'max:200'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] },
						{ field: 'description', rules: ['required', 'min:10'] }
					]
				},
				faq: {
					enabled: true,
					fields: ['id', 'question', 'answer', 'category', 'order', 'active', 'views', 'helpful', 'unhelpful', 'createdAt', 'updatedAt'],
					relationships: ['tags'],
					indexes: ['id', 'question', 'category', 'active', 'order'],
					validations: [
						{ field: 'question', rules: ['required', 'min:5', 'max:500'] },
						{ field: 'answer', rules: ['required', 'min:10'] },
						{ field: 'category', rules: ['required', 'min:2', 'max:50'] }
					]
				},
				user: {
					enabled: true,
					fields: ['id', 'name', 'email', 'password', 'role', 'active', 'emailVerified', 'lastLogin', 'avatar', 'bio', 'socialLinks', 'preferences', 'createdAt', 'updatedAt'],
					relationships: ['blogPosts', 'projects', 'testimonials'],
					indexes: ['id', 'email', 'name', 'role', 'active', 'emailVerified'],
					validations: [
						{ field: 'name', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'email', rules: ['required', 'email', 'unique'] },
						{ field: 'password', rules: ['required', 'min:8'] },
						{ field: 'role', rules: ['required', 'in:admin,editor,author,user'] }
					]
				},
				category: {
					enabled: true,
					fields: ['id', 'name', 'slug', 'description', 'icon', 'image', 'order', 'active', 'createdAt', 'updatedAt'],
					relationships: ['blogPosts', 'caseStudies', 'projects', 'services'],
					indexes: ['id', 'slug', 'name', 'active', 'order'],
					validations: [
						{ field: 'name', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] }
					]
				},
				tag: {
					enabled: true,
					fields: ['id', 'name', 'slug', 'description', 'color', 'active', 'createdAt', 'updatedAt'],
					relationships: ['blogPosts', 'caseStudies', 'projects', 'faqs'],
					indexes: ['id', 'slug', 'name', 'active'],
					validations: [
						{ field: 'name', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'slug', rules: ['required', 'min:3', 'max:200', 'unique'] }
					]
				},
				media: {
					enabled: true,
					fields: ['id', 'name', 'filename', 'path', 'url', 'mimeType', 'size', 'width', 'height', 'alt', 'title', 'description', 'tags', 'metadata', 'createdAt', 'updatedAt'],
					relationships: ['blogPosts', 'caseStudies', 'projects', 'services'],
					indexes: ['id', 'filename', 'mimeType', 'size', 'createdAt'],
					validations: [
						{ field: 'name', rules: ['required', 'min:2', 'max:200'] },
						{ field: 'filename', rules: ['required', 'min:2', 'max:200'] },
						{ field: 'path', rules: ['required'] },
						{ field: 'url', rules: ['required', 'url'] }
					]
				},
				comment: {
					enabled: true,
					fields: ['id', 'content', 'authorName', 'authorEmail', 'authorUrl', 'approved', 'parentId', 'postId', 'createdAt', 'updatedAt'],
					relationships: ['post', 'parent', 'replies'],
					indexes: ['id', 'postId', 'parentId', 'authorEmail', 'approved', 'createdAt'],
					validations: [
						{ field: 'content', rules: ['required', 'min:10'] },
						{ field: 'authorName', rules: ['required', 'min:2', 'max:100'] },
						{ field: 'authorEmail', rules: ['required', 'email'] }
					]
				},
				settings: {
					enabled: true,
					fields: ['id', 'key', 'value', 'type', 'description', 'group', 'autoload', 'createdAt', 'updatedAt'],
					relationships: [],
					indexes: ['id', 'key', 'group', 'autoload'],
					validations: [
						{ field: 'key', rules: ['required', 'min:2', 'max:200', 'unique'] },
						{ field: 'type', rules: ['required', 'in:string,number,boolean,array,object'] }
					]
				}
			},
			databaseSchema: {
				type: 'file-based',
				enableMigrations: true,
				enableSeeds: true,
				enableForeignKeys: true,
				enableConstraints: true,
				enableTriggers: false,
				enableViews: false,
				enableProcedures: false
			},
			apiSchema: {
				version: 'v1',
				baseUrl: '/api',
				enableOpenAPI: true,
				enableGraphQL: false,
				enableREST: true,
				enableAuthentication: true,
				enableAuthorization: true,
				enableRateLimiting: true,
				enableCaching: true,
				enableValidation: true,
				enableDocumentation: true
			},
			fileStructure: {
				baseDir: './data',
				dataDir: './data/content',
				mediaDir: './data/media',
				cacheDir: './data/cache',
				backupDir: './data/backups',
				logDir: './data/logs',
				tempDir: './data/temp',
				configDir: './data/config',
				enableVersionControl: true,
				enableFileMonitoring: true,
				enableFileCompression: true,
				enableFileEncryption: false,
				enableFileBackups: true
			},
			...config
		}
	}

	async generateTemplate(projectName: string, options: DataTemplateOptions = {}): Promise<GeneratedDataTemplate> {
		const {
			path = './templates/data',
			dataTypes = ['blogPost', 'caseStudy', 'project', 'testimonial', 'teamMember', 'service', 'faq', 'user', 'category', 'tag', 'media', 'comment', 'settings'],
			includeDatabaseSchema = true,
			includeAPISchema = true,
			includeFileStructure = true,
			includeVersioning = true,
			includeTimestamps = true,
			includeSoftDeletes = true,
			includeRelationships = true,
			includeMetadata = true,
			includeValidation = true,
			includeIndexing = true,
			includeCaching = true,
			includeBackups = true,
			includeEncryption = false,
			includeCompression = true,
			includeAuditing = true,
			databaseType = 'file-based',
			apiVersion = 'v1',
			baseUrl = '/api',
			config: customConfig = {}
		} = options

		// Merge custom configuration
		const finalConfig = {
			...this.config,
			...customConfig,
			defaultStructure: {
				...this.config.defaultStructure,
				enableVersioning: includeVersioning,
				enableTimestamps: includeTimestamps,
				enableSoftDeletes: includeSoftDeletes,
				enableRelationships: includeRelationships,
				enableMetadata: includeMetadata,
				enableValidation: includeValidation,
				enableIndexing: includeIndexing,
				enableCaching: includeCaching,
				enableBackups: includeBackups,
				enableEncryption: includeEncryption,
				enableCompression: includeCompression,
				enableAuditing: includeAuditing
			},
			databaseSchema: {
				...this.config.databaseSchema,
				type: databaseType
			},
			apiSchema: {
				...this.config.apiSchema,
				version: apiVersion,
				baseUrl: baseUrl
			}
		}

		const templatePath = join(path, projectName)
		const generatedFiles: string[] = []

		try {
			// Create template directory structure
			this.createDirectoryStructure(templatePath)

			// Generate data type templates
			dataTypes.forEach(dataType => {
				if (finalConfig.dataTypeTemplates[dataType].enabled) {
					this.generateDataTypeTemplate(templatePath, finalConfig, dataType)
				}
			})

			// Generate database schema
			if (includeDatabaseSchema) {
				this.generateDatabaseSchema(templatePath, finalConfig)
			}

			// Generate API schema
			if (includeAPISchema) {
				this.generateAPISchema(templatePath, finalConfig)
			}

			// Generate file structure
			if (includeFileStructure) {
				this.generateFileStructure(templatePath, finalConfig)
			}

			// Generate utility templates
			this.generateUtilityTemplates(templatePath, finalConfig)

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Data structure template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate data structure template: ${error instanceof Error ? error.message : 'Unknown error'}`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		}
	}

	private createDirectoryStructure(basePath: string): void {
		const directories = [
			'templates',
			'schemas',
			'migrations',
			'seeds',
			'validators',
			'indexes',
			'relationships',
			'config',
			'docs'
		]

		directories.forEach(dir => {
			const fullPath = join(basePath, dir)
			if (!existsSync(fullPath)) {
				mkdirSync(fullPath, { recursive: true })
			}
		})
	}

	private generateDataTypeTemplate(basePath: string, config: DataTemplateConfig, dataType: string): void {
		const templateConfig = config.dataTypeTemplates[dataType]

		const template = `
<!-- ${dataType}-template.json -->
{
	"name": "${dataType}",
	"version": "${config.version}",
	"enabled": ${templateConfig.enabled},
	"fields": ${JSON.stringify(templateConfig.fields, null, 2)},
	"relationships": ${JSON.stringify(templateConfig.relationships, null, 2)},
	"indexes": ${JSON.stringify(templateConfig.indexes, null, 2)},
	"validations": ${JSON.stringify(templateConfig.validations, null, 2)},
	"settings": {
		"versioning": ${config.defaultStructure.enableVersioning},
		"timestamps": ${config.defaultStructure.enableTimestamps},
		"softDeletes": ${config.defaultStructure.enableSoftDeletes},
		"metadata": ${config.defaultStructure.enableMetadata},
		"validation": ${config.defaultStructure.enableValidation},
		"indexing": ${config.defaultStructure.enableIndexing},
		"caching": ${config.defaultStructure.enableCaching},
		"encryption": ${config.defaultStructure.enableEncryption},
		"compression": ${config.defaultStructure.enableCompression},
		"auditing": ${config.defaultStructure.enableAuditing}
	}
}
`

		this.writeFile(basePath, `templates/${dataType}-template.json`, template)

		// Generate TypeScript interface
		const interfaceTemplate = this.generateTypeScriptInterface(dataType, templateConfig)
		this.writeFile(basePath, `templates/${dataType}-interface.ts`, interfaceTemplate)

		// Generate validation schema
		const validationTemplate = this.generateValidationSchema(dataType, templateConfig)
		this.writeFile(basePath, `validators/${dataType}-validator.ts`, validationTemplate)

		// Generate index template
		const indexTemplate = this.generateIndexTemplate(dataType, templateConfig)
		this.writeFile(basePath, `indexes/${dataType}-index.json`, indexTemplate)
	}

	private generateTypeScriptInterface(dataType: string, templateConfig: any): string {
		const interfaceName = this.capitalize(dataType.replace(/([A-Z])/g, ' $1').trim())
		const fields = templateConfig.fields.map((field: string) => {
			const fieldType = this.inferFieldType(field)
			const optionalField = field === 'id' || field.includes('At') ? '' : '?'
			return `	${field}${optionalField}: ${fieldType}`
		}).join('\n')

		return `
// ${dataType}-interface.ts
export interface ${interfaceName} {
${fields}

	// Metadata
	${templateConfig.enabled ? `
	metadata?: {
		[key: string]: any
	}` : ''}

	// Relationships
	${templateConfig.relationships.length > 0 ? `
	${templateConfig.relationships.map((rel: string) => {
		const relType = this.inferRelationshipType(rel)
		return `	${rel}?: ${relType}`
	}).join('\n\t')}` : ''}

	// Version control
	${config.defaultStructure.enableVersioning ? `
	version?: number
	previousVersions?: ${interfaceName}[]` : ''}

	// Soft delete
	${config.defaultStructure.enableSoftDeletes ? `
	deletedAt?: Date | null
	isDeleted?: boolean` : ''}
}

// Type definitions
export type ${interfaceName}Field = ${templateConfig.fields.map((f: string) => `'${f}'`).join(' | ')};
export type ${interfaceName}Relationship = ${templateConfig.relationships.length > 0 ? templateConfig.relationships.map((r: string) => `'${r}'`).join(' | ') : 'never'};
`
	}

	private generateValidationSchema(dataType: string, templateConfig: any): string {
		const interfaceName = this.capitalize(dataType.replace(/([A-Z])/g, ' $1').trim())

		return `
// ${dataType}-validator.ts
import { z } from 'zod'
import type { ${interfaceName} } from '../templates/${dataType}-interface'

export const ${dataType}Validator = z.object({
	${templateConfig.validations.map((validation: any) => {
		const rules = validation.rules.map((rule: string) => {
			if (rule === 'required') return '.min(1)'
			if (rule.startsWith('min:')) return `.min(${rule.split(':')[1]})`
			if (rule.startsWith('max:')) return `.max(${rule.split(':')[1]})`
			if (rule === 'email') return '.email()'
			if (rule === 'url') return '.url()'
			if (rule === 'numeric') return '.number()'
			if (rule.startsWith('in:')) {
				const values = rule.split(':')[1].split(',').map((v: string) => `'${v}'`).join(', ')
				return `.z.enum([${values}])`
			}
			if (rule === 'unique') return '' // Handled separately
			return ''
		}).filter(Boolean).join('')

		return `	${validation.field}: z.string()${rules}`
	}).join(',\n')}
})

export type ${interfaceName}Create = Omit<z.infer<typeof ${dataType}Validator>, 'id' | 'createdAt' | 'updatedAt'>
export type ${interfaceName}Update = Partial<${interfaceName}Create>
`
	}

	private generateIndexTemplate(dataType: string, templateConfig: any): string {
		return `
// ${dataType}-index.json
{
	"indexName": "${dataType}",
	"fields": ${JSON.stringify(templateConfig.indexes, null, 2)},
	"options": {
		"unique": ["id", "slug"],
		"partialFilterExpression": {
			"active": true
		}
	},
	"weights": {
		"title": 10,
		"description": 5,
		"content": 3
	}
}
`
	}

	private generateDatabaseSchema(basePath: string, config: DataTemplateConfig): void {
		const schema = `
<!-- database-schema.json -->
{
	"version": "${config.version}",
	"type": "${config.databaseSchema.type}",
	"settings": {
		"enableMigrations": ${config.databaseSchema.enableMigrations},
		"enableSeeds": ${config.databaseSchema.enableSeeds},
		"enableForeignKeys": ${config.databaseSchema.enableForeignKeys},
		"enableConstraints": ${config.databaseSchema.enableConstraints},
		"enableTriggers": ${config.databaseSchema.enableTriggers},
		"enableViews": ${config.databaseSchema.enableViews},
		"enableProcedures": ${config.databaseSchema.enableProcedures}
	},
	"tables": ${JSON.stringify(config.dataTypeTemplates, null, 2)}
}
`

		this.writeFile(basePath, 'schemas/database-schema.json', schema)

		// Generate migration template
		const migrationTemplate = `
// migration-template.sql
-- Migration template for ${config.databaseSchema.type}

-- Create tables
{{#each tables}}
CREATE TABLE IF NOT EXISTS {{ this.name }} (
	id SERIAL PRIMARY KEY,
	{{#each this.fields}}
	{{ this }} {{@root.getType this}}{{#unless @last}},{{/unless}}
	{{/each}}
	{{#if @root.enableTimestamps}},
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	{{/if}}
	{{#if @root.enableSoftDeletes}},
	deleted_at TIMESTAMP NULL,
	is_deleted BOOLEAN DEFAULT FALSE
	{{/if}}
	{{#if @root.enableVersioning}},
	version INTEGER DEFAULT 1
	{{/if}}
);

-- Create indexes
{{#each this.indexes}}
CREATE INDEX IF NOT EXISTS idx_{{../this.name}}_{{this}} ON {{../this.name}} ({{this}});
{{/each}}

-- Create foreign key constraints
{{#each this.relationships}}
{{#if (lookupForeignKey this)}}
ALTER TABLE {{../this.name}} ADD CONSTRAINT fk_{{../this.name}}_{{this}}
FOREIGN KEY ({{this}}_id) REFERENCES {{this}} (id)
ON DELETE CASCADE ON UPDATE CASCADE;
{{/if}}
{{/each}}
{{/each}}

-- Create triggers
{{#if @root.enableTimestamps}}
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

{{#each tables}}
CREATE TRIGGER update_{{this.name}}_updated_at
    BEFORE UPDATE ON {{this.name}}
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
{{/each}}
{{/if}}
`

		this.writeFile(basePath, 'migrations/migration-template.sql', migrationTemplate)

		// Generate seed template
		const seedTemplate = `
// seed-template.json
{
	"version": "${config.version}",
	"data": {
		{{#each dataTypes}}
		"{{this}}": [
			{
				"id": 1,
				{{#each (lookupFields this)}}
				"{{this}}": "Sample {{this}} value"{{#unless @last}},{{/unless}}
				{{/each}}
			}
		]{{#unless @last}},{{/unless}}
		{{/each}}
	}
}
`

		this.writeFile(basePath, 'seeds/seed-template.json', seedTemplate)
	}

	private generateAPISchema(basePath: string, config: DataTemplateConfig): void {
		const schema = `
<!-- api-schema.json -->
{
	"openapi": "3.0.0",
	"info": {
		"title": "API Schema",
		"version": "${config.apiSchema.version}",
		"description": "REST API schema for data management"
	},
	"servers": [
		{
			"url": "${config.apiSchema.baseUrl}",
			"description": "Development server"
		}
	],
	"components": {
		"schemas": ${JSON.stringify(config.dataTypeTemplates, null, 2)},
		"securitySchemes": {
			"bearerAuth": {
				"type": "http",
				"scheme": "bearer"
			}
		}
	},
	"paths": {
		{{#each dataTypes}}
		"/{{this}}": {
			"get": {
				"summary": "Get all {{this}}",
				"responses": {
					"200": {
						"description": "List of {{this}}",
						"content": {
							"application/json": {
								"schema": {
									"type": "array",
									"items": { "$ref": "#/components/schemas/{{this}}" }
								}
							}
						}
					}
				}
			},
			"post": {
				"summary": "Create {{this}}",
				"requestBody": {
					"required": true,
					"content": {
						"application/json": {
							"schema": { "$ref": "#/components/schemas/{{this}}" }
						}
					}
				},
				"responses": {
					"201": {
						"description": "{{this}} created successfully"
					}
				}
			}
		},
		"/{{this}}/{id}": {
			"get": {
				"summary": "Get {{this}} by ID",
				"parameters": [
					{
						"name": "id",
						"in": "path",
						"required": true,
						"schema": { "type": "string" }
					}
				],
				"responses": {
					"200": {
						"description": "{{this}} details",
						"content": {
							"application/json": {
								"schema": { "$ref": "#/components/schemas/{{this}}" }
							}
						}
					}
				}
			},
			"put": {
				"summary": "Update {{this}}",
				"parameters": [
					{
						"name": "id",
						"in": "path",
						"required": true,
						"schema": { "type": "string" }
					}
				],
				"requestBody": {
					"required": true,
					"content": {
						"application/json": {
							"schema": { "$ref": "#/components/schemas/{{this}}" }
						}
					}
				},
				"responses": {
					"200": {
						"description": "{{this}} updated successfully"
					}
				}
			},
			"delete": {
				"summary": "Delete {{this}}",
				"parameters": [
					{
						"name": "id",
						"in": "path",
						"required": true,
						"schema": { "type": "string" }
					}
				],
				"responses": {
					"204": {
						"description": "{{this}} deleted successfully"
					}
				}
			}
		}
		{{/each}}
	},
	"security": [
		{
			"bearerAuth": []
		}
	]
}
`

		this.writeFile(basePath, 'schemas/api-schema.json', schema)
	}

	private generateFileStructure(basePath: string, config: DataTemplateConfig): void {
		const structure = `
<!-- file-structure.json -->
{
	"version": "${config.version}",
	"structure": {
		"baseDir": "${config.fileStructure.baseDir}",
		"directories": {
			"content": "${config.fileStructure.dataDir}",
			"media": "${config.fileStructure.mediaDir}",
			"cache": "${config.fileStructure.cacheDir}",
			"backups": "${config.fileStructure.backupDir}",
			"logs": "${config.fileStructure.logDir}",
			"temp": "${config.fileStructure.tempDir}",
			"config": "${config.fileStructure.configDir}"
		},
		"settings": {
			"enableVersionControl": ${config.fileStructure.enableVersionControl},
			"enableFileMonitoring": ${config.fileStructure.enableFileMonitoring},
			"enableFileCompression": ${config.fileStructure.enableFileCompression},
			"enableFileEncryption": ${config.fileStructure.enableFileEncryption},
			"enableFileBackups": ${config.fileStructure.enableFileBackups}
		},
		"fileTypes": {
			"content": [".json", ".md", ".html"],
			"media": [".jpg", ".jpeg", ".png", ".gif", ".svg", ".mp4", ".mp3", ".pdf"],
			"config": [".json", ".yaml", ".env"],
			"cache": [".cache", ".tmp"],
			"logs": [".log"]
		}
	}
}
`

		this.writeFile(basePath, 'config/file-structure.json', structure)

		// Generate directory structure script
		const createDirsScript = `
#!/bin/bash
# create-directories.sh

# Base directory
BASE_DIR="${config.fileStructure.baseDir}"

# Create directories
echo "Creating directory structure..."

mkdir -p "$BASE_DIR"
mkdir -p "${config.fileStructure.dataDir}"
mkdir -p "${config.fileStructure.mediaDir}/images"
mkdir -p "${config.fileStructure.mediaDir}/videos"
mkdir -p "${config.fileStructure.mediaDir}/documents"
mkdir -p "${config.fileStructure.cacheDir}"
mkdir -p "${config.fileStructure.backupDir}"
mkdir -p "${config.fileStructure.logDir}"
mkdir -p "${config.fileStructure.tempDir}"
mkdir -p "${config.fileStructure.configDir}"

# Create .gitkeep files
touch "${config.fileStructure.dataDir}/.gitkeep"
touch "${config.fileStructure.mediaDir}/.gitkeep"
touch "${config.fileStructure.cacheDir}/.gitkeep"
touch "${config.fileStructure.backupDir}/.gitkeep"
touch "${config.fileStructure.logDir}/.gitkeep"
touch "${config.fileStructure.tempDir}/.gitkeep"
touch "${config.fileStructure.configDir}/.gitkeep"

echo "Directory structure created successfully!"
`

		this.writeFile(basePath, 'scripts/create-directories.sh', createDirsScript)
	}

	private generateUtilityTemplates(basePath: string, config: DataTemplateConfig): void {
		// Data validation utility
		const validationUtil = `
// data-validator.ts
import { z } from 'zod'

export class DataValidator {
	private schemas: Map<string, z.ZodSchema> = new Map()

	constructor() {
		// Load all validation schemas
		{{#each dataTypes}}
		const {{this}}Schema = require('./validators/{{this}}-validator').{{this}}Validator
		this.schemas.set('{{this}}', {{this}}Schema)
		{{/each}}
	}

	validate(dataType: string, data: any): { isValid: boolean; errors: string[] } {
		const schema = this.schemas.get(dataType)
		if (!schema) {
			return { isValid: false, errors: [\`Unknown data type: \${dataType}\`] }
		}

		try {
			schema.parse(data)
			return { isValid: true, errors: [] }
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map(err => \`\${err.path.join('.')}: \${err.message}\`)
				return { isValid: false, errors }
			}
			return { isValid: false, errors: ['Validation failed'] }
		}
	}
}
`

		this.writeFile(basePath, 'utils/data-validator.ts', validationUtil)

		// Data migration utility
		const migrationUtil = `
// data-migrator.ts
export class DataMigrator {
	private version: string = '${config.version}'

	async migrate(data: any, fromVersion: string, toVersion: string): Promise<any> {
		if (fromVersion === toVersion) {
			return data
		}

		// Apply migration scripts
		const migrations = this.getMigrations(fromVersion, toVersion)

		for (const migration of migrations) {
			data = await migration(data)
		}

		return data
	}

	private getMigrations(fromVersion: string, toVersion: string): Array<(data: any) => Promise<any>> {
		// Return appropriate migration functions based on version range
		return []
	}
}
`

		this.writeFile(basePath, 'utils/data-migrator.ts', migrationUtil)

		// Data backup utility
		const backupUtil = `
// data-backup.ts
import { writeFileSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'

export class DataBackup {
	private backupDir: string

	constructor(backupDir: string = '${config.fileStructure.backupDir}') {
		this.backupDir = backupDir
	}

	async createBackup(data: any, name?: string): Promise<string> {
		const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
		const backupName = name || \`backup-\${timestamp}\`
		const backupPath = join(this.backupDir, \`\${backupName}.json\`)

		const backupData = {
			version: '${config.version}',
			timestamp: new Date().toISOString(),
			data: data
		}

		writeFileSync(backupPath, JSON.stringify(backupData, null, 2))
		return backupPath
	}

	async restoreBackup(backupPath: string): Promise<any> {
		if (!existsSync(backupPath)) {
			throw new Error(\`Backup file not found: \${backupPath}\`)
		}

		const backupData = JSON.parse(readFileSync(backupPath, 'utf-8'))
		return backupData.data
	}

	listBackups(): string[] {
		// List all backup files
		return []
	}
}
`

		this.writeFile(basePath, 'utils/data-backup.ts', backupUtil)
	}

	private generateConfigFile(basePath: string, config: DataTemplateConfig): void {
		const configContent = {
			version: config.version,
			defaultStructure: config.defaultStructure,
			dataTypeTemplates: config.dataTypeTemplates,
			databaseSchema: config.databaseSchema,
			apiSchema: config.apiSchema,
			fileStructure: config.fileStructure
		}

		this.writeFile(basePath, 'config/data-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: DataTemplateConfig): void {
		const documentation = `# Data Structure Template Documentation

This template provides a comprehensive data structure system with the following features:

## Features

- **Multiple Data Types**: Support for blog posts, case studies, projects, testimonials, team members, services, FAQs, users, categories, tags, media, comments, and settings
- **Database Schema**: Full database schema support with migrations and seeds
- **API Schema**: REST API schema with OpenAPI documentation
- **File Structure**: Organized file structure for data storage
- **Validation**: Comprehensive data validation using Zod schemas
- **Indexing**: Search indexing for improved performance
- **Versioning**: Data versioning and migration support
- **Relationships**: Support for data relationships and foreign keys
- **Metadata**: Flexible metadata storage
- **Caching**: Built-in caching support
- **Backups**: Automated backup and restore functionality
- **Encryption**: Optional data encryption
- **Compression**: File compression support
- **Auditing**: Change tracking and audit logs

## Data Types

### Blog Post
- Fields: id, title, slug, content, excerpt, featuredImage, authorId, status, publishedAt, createdAt, updatedAt
- Relationships: author, categories, tags, comments
- Indexes: id, slug, authorId, status, publishedAt

### Case Study
- Fields: id, title, slug, client, industry, overview, challenge, solution, results, featuredImage, status, publishedAt, createdAt, updatedAt
- Relationships: categories, tags, technologies, testimonials
- Indexes: id, slug, client, industry, status, publishedAt

### Project
- Fields: id, title, slug, client, description, startDate, endDate, budget, status, featuredImage, createdAt, updatedAt
- Relationships: categories, tags, technologies, teamMembers, milestones, tasks
- Indexes: id, slug, client, status, startDate, endDate

### Testimonial
- Fields: id, author, content, rating, position, company, avatar, featured, verified, createdAt, updatedAt
- Relationships: services
- Indexes: id, author, rating, featured, verified, createdAt

### Team Member
- Fields: id, name, slug, title, bio, avatar, email, phone, socialLinks, order, active, createdAt, updatedAt
- Relationships: projects, services
- Indexes: id, slug, name, email, active, order

### Service
- Fields: id, title, slug, description, shortDescription, icon, featured, order, createdAt, updatedAt
- Relationships: categories, pricing, features, testimonials, projects, teamMembers
- Indexes: id, slug, title, featured, order

### FAQ
- Fields: id, question, answer, category, order, active, views, helpful, unhelpful, createdAt, updatedAt
- Relationships: tags
- Indexes: id, question, category, active, order

### User
- Fields: id, name, email, password, role, active, emailVerified, lastLogin, avatar, bio, socialLinks, preferences, createdAt, updatedAt
- Relationships: blogPosts, projects, testimonials
- Indexes: id, email, name, role, active, emailVerified

### Category
- Fields: id, name, slug, description, icon, image, order, active, createdAt, updatedAt
- Relationships: blogPosts, caseStudies, projects, services
- Indexes: id, slug, name, active, order

### Tag
- Fields: id, name, slug, description, color, active, createdAt, updatedAt
- Relationships: blogPosts, caseStudies, projects, faqs
- Indexes: id, slug, name, active

### Media
- Fields: id, name, filename, path, url, mimeType, size, width, height, alt, title, description, tags, metadata, createdAt, updatedAt
- Relationships: blogPosts, caseStudies, projects, services
- Indexes: id, filename, mimeType, size, createdAt

### Comment
- Fields: id, content, authorName, authorEmail, authorUrl, approved, parentId, postId, createdAt, updatedAt
- Relationships: post, parent, replies
- Indexes: id, postId, parentId, authorEmail, approved, createdAt

### Settings
- Fields: id, key, value, type, description, group, autoload, createdAt, updatedAt
- Relationships: none
- Indexes: id, key, group, autoload

## Configuration

The template is configured via the \`config/data-template.json\` file:

### Default Structure
- \`enableVersioning\`: Enable data versioning
- \`enableTimestamps\`: Enable created_at and updated_at timestamps
- \`enableSoftDeletes\`: Enable soft delete functionality
- \`enableRelationships\`: Enable data relationships
- \`enableMetadata\`: Enable metadata storage
- \`enableValidation\`: Enable data validation
- \`enableIndexing\`: Enable search indexing
- \`enableCaching\`: Enable data caching
- \`enableBackups\**: Enable automated backups
- \`enableEncryption\**: Enable data encryption
- \`enableCompression\**: Enable file compression
- \`enableAuditing\**: Enable change auditing

### Database Schema
- \`type\`: Database type (postgresql, mysql, sqlite, mongodb, file-based)
- \`enableMigrations\`: Enable database migrations
- \`enableSeeds\`: Enable database seeds
- \`enableForeignKeys\`: Enable foreign key constraints
- \`enableConstraints\**: Enable database constraints
- \`enableTriggers\**: Enable database triggers
- \`enableViews\`: Enable database views
- \`enableProcedures\**: Enable stored procedures

### API Schema
- \`version\`: API version
- \`baseUrl\`: API base URL
- \`enableOpenAPI\`: Enable OpenAPI documentation
- \`enableGraphQL\`: Enable GraphQL support
- \`enableREST\`: Enable REST API
- \`enableAuthentication\`: Enable API authentication
- \`enableAuthorization\`: Enable API authorization
- \`enableRateLimiting\`: Enable rate limiting
- \`enableCaching\`: Enable API caching
- \`enableValidation\`: Enable API validation
- \`enableDocumentation\`: Enable API documentation

### File Structure
- \`baseDir\`: Base directory for data storage
- \`dataDir\`: Directory for content data
- \`mediaDir\`: Directory for media files
- \`cacheDir\`: Directory for cache files
- \`backupDir\`: Directory for backup files
- \`logDir\`: Directory for log files
- \`tempDir\`: Directory for temporary files
- \`configDir\`: Directory for configuration files

## Usage

1. Copy the template files to your project
2. Configure the template settings in \`config/data-template.json\`
3. Run the directory creation script: \`./scripts/create-directories.sh\`
4. Use the provided utilities for data validation, migration, and backup
5. Customize the templates as needed

## Utilities

### Data Validator
- \`DataValidator\`: Validate data against Zod schemas
- \`validate(dataType, data)\`: Validate data of a specific type

### Data Migrator
- \`DataMigrator\`: Migrate data between versions
- \`migrate(data, fromVersion, toVersion)\`: Migrate data

### Data Backup
- \`DataBackup\`: Create and restore data backups
- \`createBackup(data, name)\`: Create backup
- \`restoreBackup(backupPath)\`: Restore backup
- \`listBackups()\`: List available backups

## File Structure

\`\`\`
data/
├── content/           # Content data files
├── media/             # Media files
│   ├── images/
│   ├── videos/
│   └── documents/
├── cache/             # Cache files
├── backups/           # Backup files
├── logs/              # Log files
├── temp/              # Temporary files
└── config/            # Configuration files
\`\`\`

## Customization

You can customize the templates by:

1. Modifying the JSON templates in the \`templates/\` directory
2. Adding custom validation schemas in \`validators/\`
3. Adding custom indexes in \`indexes/\`
4. Modifying the database schema in \`schemas/\`
5. Adding custom utilities in \`utils/\`
6. Modifying the configuration in \`config/data-template.json\`

## Integration

This template is designed to work with various databases and storage systems. The template provides a flexible structure that can be adapted to different requirements and technologies.

## Support

For support and questions, please refer to the main project documentation.
`

		this.writeFile(basePath, 'README.md', documentation)
	}

	private writeFile(basePath: string, relativePath: string, content: string): void {
		const fullPath = join(basePath, relativePath)
		const dir = dirname(fullPath)

		if (!existsSync(dir)) {
			mkdirSync(dir, { recursive: true })
		}

		writeFileSync(fullPath, content.trim())
	}

	private capitalize(str: string): string {
		return str.charAt(0).toUpperCase() + str.slice(1)
	}

	private inferFieldType(field: string): string {
		if (field.includes('At') || field.includes('Date')) return 'Date'
		if (field.includes('price') || field.includes('budget') || field.includes('size') || field.includes('width') || field.includes('height')) return 'number'
		if (field.includes('active') || field.includes('featured') || field.includes('verified') || field.includes('approved') || field.includes('autoload')) return 'boolean'
		if (field.includes('email') || field.includes('url')) return 'string'
		if (field === 'id') return 'string'
		if (field.includes('password')) return 'string'
		return 'string'
	}

	private inferRelationshipType(rel: string): string {
		if (rel === 'author' || rel === 'parent') return `${this.capitalize(rel)} | null`
		if (rel.includes('ies') || rel.includes('s')) return `${this.capitalize(rel.slice(0, -1))}[]`
		return `${this.capitalize(rel)}[]`
	}

	private inferRelationshipType(rel: string): string {
		if (rel === 'author' || rel === 'parent') return `${this.capitalize(rel)} | null`
		if (rel.includes('ies') || rel.includes('s')) return `${this.capitalize(rel.slice(0, -1))}[]`
		return `${this.capitalize(rel)}[]`
	}
}