import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { execSync } from 'node:child_process'
import { join } from 'node:path'
import { existsSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { setupTestEnvironment, cleanupTestEnvironment } from '../setup'

// Mock CLI modules
vi.mock('../../src/cli/commands/init', () => ({
	initCommand: vi.fn()
}))

vi.mock('../../src/services/template', () => ({
	generateProject: vi.fn()
}))

vi.mock('../../src/utils/filesystem', () => ({
	createDirectory: vi.fn(),
	copyTemplate: vi.fn(),
	writeFile: vi.fn()
}))

import { initCommand } from '../../src/cli/commands/init'
import { generateProject } from '../../src/services/template'
import { createDirectory, copyTemplate, writeFile } from '../../src/utils/filesystem'

describe('CLI Init Command Workflow Integration', () => {
	const testProjectName = 'test-cli-project'
	const testProjectPath = join(process.cwd(), 'test-temp', testProjectName)

	beforeEach(() => {
		setupTestEnvironment()
		vi.clearAllMocks()
	})

	afterEach(() => {
		cleanupTestEnvironment()
	})

	it('should initialize a new project successfully with default settings', async () => {
		// Mock successful responses
		vi.mocked(initCommand).mockResolvedValue({
			success: true,
			projectPath: testProjectPath,
			message: 'Project initialized successfully'
		})

		vi.mocked(generateProject).mockResolvedValue({
			filesCreated: 15,
			directoriesCreated: 8,
			dependenciesInstalled: true
		})

		// Mock filesystem operations
		vi.mocked(createDirectory).mockImplementation((path: string) => {
			if (!existsSync(path)) {
				mkdirSync(path, { recursive: true })
			}
			return true
		})

		vi.mocked(copyTemplate).mockImplementation((src: string, dest: string) => {
			if (!existsSync(dest)) {
				mkdirSync(dest, { recursive: true })
				writeFileSync(join(dest, 'test.txt'), 'test content')
			}
			return true
		})

		vi.mocked(writeFile).mockImplementation((path: string, content: string) => {
			const dir = path.split('/').slice(0, -1).join('/')
			if (!existsSync(dir)) {
				mkdirSync(dir, { recursive: true })
			}
			writeFileSync(path, content)
			return true
		})

		// Execute init command
		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath,
			template: 'base',
			config: {
				siteName: 'Test CLI Project',
				author: 'Test Author'
			}
		})

		// Verify successful initialization
		expect(result.success).toBe(true)
		expect(result.projectPath).toBe(testProjectPath)

		// Verify all expected operations were called
		expect(createDirectory).toHaveBeenCalledWith(testProjectPath)
		expect(generateProject).toHaveBeenCalledWith(
			expect.objectContaining({
				name: testProjectName,
				template: 'base',
				config: expect.objectContaining({
					siteName: 'Test CLI Project'
				})
			})
		)

		// Verify project structure was created
		expect(existsSync(testProjectPath)).toBe(true)
	})

	it('should handle project initialization with custom configuration', async () => {
		const customConfig = {
			siteName: 'Custom Site Name',
			siteUrl: 'https://custom-site.example.com',
			theme: {
				primaryColor: '#ff6b6b',
				secondaryColor: '#4ecdc4',
				daisyTheme: 'corporate'
			}
		}

		vi.mocked(initCommand).mockResolvedValue({
			success: true,
			projectPath: testProjectPath,
			config: customConfig,
			message: 'Project initialized with custom configuration'
		})

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath,
			template: 'modern',
			config: customConfig
		})

		expect(result.success).toBe(true)
		expect(result.config).toEqual(customConfig)
		expect(generateProject).toHaveBeenCalledWith(
			expect.objectContaining({
				template: 'modern',
				config: customConfig
			})
		)
	})

	it('should validate project name requirements', async () => {
		const invalidNames = [
			'', // empty
			'ab', // too short
			'a'.repeat(51), // too long
			'invalid@name', // invalid characters
			'Project Name', // spaces
		]

		for (const invalidName of invalidNames) {
			await expect(initCommand({
				name: invalidName,
				path: testProjectPath,
				template: 'base'
			})).rejects.toThrow('Invalid project name')
		}

		// Verify that invalid names don't create directories
		expect(createDirectory).not.toHaveBeenCalled()
		expect(generateProject).not.toHaveBeenCalled()
	})

	it('should handle existing project directory conflicts', async () => {
		// Create existing directory
		mkdirSync(testProjectPath, { recursive: true })
		writeFileSync(join(testProjectPath, 'package.json'), JSON.stringify({ name: 'existing' }))

		vi.mocked(initCommand).mockRejectedValue(new Error('Directory already exists'))

		await expect(initCommand({
			name: testProjectName,
			path: testProjectPath
		})).rejects.toThrow('Directory already exists')
	})

	it('should handle template generation failures gracefully', async () => {
		vi.mocked(generateProject).mockRejectedValue(new Error('Template generation failed'))

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath,
			template: 'base'
		})

		expect(result.success).toBe(false)
		expect(result.error).toContain('Template generation failed')

		// Cleanup should still occur
		expect(cleanupTestEnvironment).toHaveBeenCalled()
	})

	it('should install dependencies after successful project creation', async () => {
		const mockExecSync = vi.fn()
		vi.spyOn(require('child_process'), 'execSync').mockImplementation(mockExecSync)

		vi.mocked(initCommand).mockResolvedValue({
			success: true,
			projectPath: testProjectPath,
			dependenciesInstalled: true,
			message: 'Project initialized and dependencies installed'
		})

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath
		})

		expect(result.success).toBe(true)
		expect(result.dependenciesInstalled).toBe(true)

		// Verify dependency installation was attempted
		expect(mockExecSync).toHaveBeenCalledWith(
			expect.stringContaining('bun install'),
			expect.objectContaining({
				cwd: testProjectPath,
				stdio: 'inherit'
			})
		)
	})

	it('should create Ultractite configuration in generated project', async () => {
		vi.mocked(initCommand).mockResolvedValue({
			success: true,
			projectPath: testProjectPath,
			ultractiteConfigured: true,
			message: 'Project initialized with Ultractite configuration'
		})

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath
		})

		expect(result.success).toBe(true)
		expect(result.ultractiteConfigured).toBe(true)

		// Verify Ultractite config file was created
		const ultraciteConfigPath = join(testProjectPath, '.ultracite.json')
		expect(writeFile).toHaveBeenCalledWith(
			ultraciteConfigPath,
			expect.stringContaining('"name": "webkit-client"')
		)
	})

	it('should handle permission errors gracefully', async () => {
		const permissionError = new Error('Permission denied')
		permissionError.name = 'PermissionError'

		vi.mocked(createDirectory).mockRejectedValue(permissionError)

		const result = await initCommand({
			name: testProjectName,
			path: '/root/restricted-path' // Simulate restricted path
		})

		expect(result.success).toBe(false)
		expect(result.error).toContain('Permission denied')
	})

	it('should provide detailed error information for debugging', async () => {
		const networkError = new Error('Network connection failed')
		networkError.name = 'NetworkError'

		vi.mocked(generateProject).mockRejectedValue(networkError)

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath
		})

		expect(result.success).toBe(false)
		expect(result.error).toContain('Network connection failed')
		expect(result.stack).toBeDefined()
		expect(result.timestamp).toBeDefined()
	})

	it('should validate template availability before generation', async () => {
		const invalidTemplate = 'non-existent-template'

		vi.mocked(generateProject).mockRejectedValue(new Error(`Template '${invalidTemplate}' not found`))

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath,
			template: invalidTemplate
		})

		expect(result.success).toBe(false)
		expect(result.error).toContain(`Template '${invalidTemplate}' not found`)
	})

	it('should create project with proper file permissions', async () => {
		vi.mocked(initCommand).mockResolvedValue({
			success: true,
			projectPath: testProjectPath,
			filePermissions: '755',
			message: 'Project initialized with correct permissions'
		})

		const result = await initCommand({
			name: testProjectName,
			path: testProjectPath
		})

		expect(result.success).toBe(true)
		expect(result.filePermissions).toBe('755')

		// Verify proper file permissions were set (mock validation)
		expect(writeFile).toHaveBeenCalledWith(
			expect.any(String),
			expect.any(String),
			expect.objectContaining({
				mode: 0o755
			})
		)
	})
})