import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TemplateService } from '../../src/services/template-service.js';
import { existsSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import chalk from 'chalk';

describe('TemplateService Integration', () => {
	let testDir: string;
	let originalCwd: string;
	let templateService: TemplateService;

	beforeEach(() => {
		originalCwd = process.cwd();
		testDir = join(process.cwd(), 'test-template-temp');

		// Clean up and create test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);

		templateService = new TemplateService();
	});

	afterEach(() => {
		process.chdir(originalCwd);
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	describe('template initialization', () => {
		it('should initialize base template project', async () => {
			const projectConfig = await templateService.initializeProject(
				'test-base-project',
				'base',
				{ skipInstall: true, skipGit: true }
			);

			expect(projectConfig.name).toBe('test-base-project');
			expect(projectConfig.template).toBeDefined();

			// Check if project structure was created
			const projectPath = join(testDir, 'test-base-project');
			expect(existsSync(join(projectPath, 'src'))).toBe(true);
			expect(existsSync(join(projectPath, 'src', 'routes'))).toBe(true);
			expect(existsSync(join(projectPath, 'package.json'))).toBe(true);
			expect(existsSync(join(projectPath, 'webkit.config.json'))).toBe(true);

			// Check package.json content
			const packageJson = JSON.parse(readFileSync(join(projectPath, 'package.json'), 'utf8'));
			expect(packageJson.name).toBe('test-base-project');
			expect(packageJson.dependencies).toBeDefined();
			expect(packageJson.devDependencies).toBeDefined();
		});

		it('should initialize modern template project', async () => {
			const projectConfig = await templateService.initializeProject(
				'test-modern-project',
				'modern',
				{ skipInstall: true, skipGit: true }
			);

			expect(projectConfig.name).toBe('test-modern-project');
			expect(projectConfig.features).toContain('modern-layouts');

			// Check if modern template specific files were created
			const projectPath = join(testDir, 'test-modern-project');
			expect(existsSync(join(projectPath, 'src', 'routes', '+page.svelte'))).toBe(true);

			// Check if the page has modern layout content
			const pageContent = readFileSync(join(projectPath, 'src', 'routes', '+page.svelte'), 'utf8');
			expect(pageContent).toContain('navbar');
			expect(pageContent).toContain('hero');
			expect(pageContent).toContain('features');
		});

		it('should initialize cms template project', async () => {
			const projectConfig = await templateService.initializeProject(
				'test-cms-project',
				'cms',
				{ skipInstall: true, skipGit: true }
			);

			expect(projectConfig.name).toBe('test-cms-project');
			expect(projectConfig.features).toContain('cms');

			// Check if CMS specific files were created
			const projectPath = join(testDir, 'test-cms-project');
			expect(existsSync(join(projectPath, 'src', 'payload'))).toBe(true);
			expect(existsSync(join(projectPath, 'src', 'payload', 'payload.config.ts'))).toBe(true);

			// Check Payload CMS configuration
			const payloadConfig = readFileSync(join(projectPath, 'src', 'payload', 'payload.config.ts'), 'utf8');
			expect(payloadConfig).toContain('payload');
			expect(payloadConfig).toContain('sqliteAdapter');
		});

		it('should handle existing directory with force option', async () => {
			// Create existing directory
			const projectPath = join(testDir, 'test-force-project');
			mkdirSync(projectPath, { recursive: true });
			writeFileSync(join(projectPath, 'existing.txt'), 'existing file');

			// Should succeed with force option
			const projectConfig = await templateService.initializeProject(
				'test-force-project',
				'base',
				{ skipInstall: true, skipGit: true, force: true }
			);

			expect(projectConfig.name).toBe('test-force-project');
		});

		it('should fail with existing directory without force option', async () => {
			// Create existing directory
			const projectPath = join(testDir, 'test-no-force-project');
			mkdirSync(projectPath, { recursive: true });

			// Should fail without force option
			await expect(templateService.initializeProject(
				'test-no-force-project',
				'base',
				{ skipInstall: true, skipGit: true }
			)).rejects.toThrow('already exists');
		});

		it('should create correct configuration files', async () => {
			await templateService.initializeProject(
				'test-config-project',
				'base',
				{ skipInstall: true, skipGit: true }
			);

			const projectPath = join(testDir, 'test-config-project');

			// Check svelte.config.js
			expect(existsSync(join(projectPath, 'svelte.config.js'))).toBe(true);
			const svelteConfig = readFileSync(join(projectPath, 'svelte.config.js'), 'utf8');
			expect(svelteConfig).toContain('@sveltejs/adapter-auto');

			// Check vite.config.ts
			expect(existsSync(join(projectPath, 'vite.config.ts'))).toBe(true);
			const viteConfig = readFileSync(join(projectPath, 'vite.config.ts'), 'utf8');
			expect(viteConfig).toContain('sveltekit');

			// Check tailwind.config.js
			expect(existsSync(join(projectPath, 'tailwind.config.js'))).toBe(true);
			const tailwindConfig = readFileSync(join(projectPath, 'tailwind.config.js'), 'utf8');
			expect(tailwindConfig).toContain('daisyui');

			// Check tsconfig.json
			expect(existsSync(join(projectPath, 'tsconfig.json'))).toBe(true);
			const tsConfig = readFileSync(join(projectPath, 'tsconfig.json'), 'utf8');
			expect(tsConfig).toContain('compilerOptions');

			// Check .gitignore
			expect(existsSync(join(projectPath, '.gitignore'))).toBe(true);
			const gitignore = readFileSync(join(projectPath, '.gitignore'), 'utf8');
			expect(gitignore).toContain('node_modules');
		});

		it('should create correct source files', async () => {
			await templateService.initializeProject(
				'test-source-project',
				'base',
				{ skipInstall: true, skipGit: true }
			);

			const projectPath = join(testDir, 'test-source-project');

			// Check app.html
			expect(existsSync(join(projectPath, 'src', 'app.html'))).toBe(true);
			const appHtml = readFileSync(join(projectPath, 'src', 'app.html'), 'utf8');
			expect(appHtml).toContain('<html lang="en">');
			expect(appHtml).toContain('%sveltekit.body%');

			// Check +layout.svelte
			expect(existsSync(join(projectPath, 'src', 'routes', '+layout.svelte'))).toBe(true);
			const layout = readFileSync(join(projectPath, 'src', 'routes', '+layout.svelte'), 'utf8');
			expect(layout).toContain("import '../app.css'");

			// Check +page.svelte
			expect(existsSync(join(projectPath, 'src', 'routes', '+page.svelte'))).toBe(true);
			const page = readFileSync(join(projectPath, 'src', 'routes', '+page.svelte'), 'utf8');
			expect(page).toContain('Welcome to');

			// Check app.css
			expect(existsSync(join(projectPath, 'src', 'app.css'))).toBe(true);
			const appCss = readFileSync(join(projectPath, 'src', 'app.css'), 'utf8');
			expect(appCss).toContain('@tailwind base');
		});
	});

	describe('template management', () => {
		it('should return all available templates', () => {
			const templates = templateService.getTemplates();

			expect(templates.length).toBe(3); // base, cms, modern
			expect(templates.some(t => t.name === 'Base WebKit Project')).toBe(true);
			expect(templates.some(t => t.name === 'CMS WebKit Project')).toBe(true);
			expect(templates.some(t => t.name === 'Modern WebKit Project')).toBe(true);
		});

		it('should get template by name', () => {
			const template = templateService.getTemplate('base');
			expect(template).toBeDefined();
			expect(template?.name).toBe('Base WebKit Project');
		});

		it('should get template by ID', () => {
			const templates = templateService.getTemplates();
			const baseTemplate = templates.find(t => t.name === 'Base WebKit Project');
			const template = templateService.getTemplate(baseTemplate!.id);
			expect(template).toBeDefined();
			expect(template?.name).toBe('Base WebKit Project');
		});

		it('should return undefined for non-existent template', () => {
			const template = templateService.getTemplate('non-existent');
			expect(template).toBeUndefined();
		});
	});
});