import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TemplateService } from '../../src/services/template-service.js';
import { ComponentService } from '../../src/services/component-service.js';
import { DependencyService } from '../../src/services/dependency-service.js';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

describe('Services', () => {
	let testDir: string;
	let originalCwd: string;

	beforeEach(() => {
		originalCwd = process.cwd();
		testDir = join(process.cwd(), 'test-services-temp');

		// Clean up and create test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);
	});

	afterEach(() => {
		process.chdir(originalCwd);
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	describe('TemplateService', () => {
		it('should load built-in templates', () => {
			const service = new TemplateService();
			const templates = service.getTemplates();

			expect(templates.length).toBeGreaterThan(0);
			expect(templates.some(t => t.name === 'Base WebKit Project')).toBe(true);
			expect(templates.some(t => t.name === 'Modern WebKit Project')).toBe(true);
		});

		it('should get template by name', () => {
			const service = new TemplateService();
			const template = service.getTemplate('base');

			expect(template).toBeDefined();
			expect(template?.name).toBe('Base WebKit Project');
		});

		it('should return undefined for non-existent template', () => {
			const service = new TemplateService();
			const template = service.getTemplate('non-existent');

			expect(template).toBeUndefined();
		});
	});

	describe('ComponentService', () => {
		it('should get component by name', () => {
			const service = new ComponentService(testDir);
			const component = service.getComponent('hero');

			expect(component).toBeDefined();
			expect(component?.name).toBe('Hero Section');
		});

		it('should return undefined for non-existent component', () => {
			const service = new ComponentService(testDir);
			const component = service.getComponent('non-existent');

			expect(component).toBeUndefined();
		});

		it('should check if component exists', () => {
			const service = new ComponentService(testDir);

			expect(service.getComponent('navigation')).toBeDefined();
			expect(service.getComponent('hero')).toBeDefined();
			expect(service.getComponent('non-existent')).toBeUndefined();
		});
	});

	describe('DependencyService', () => {
		beforeEach(() => {
			// Create mock package.json
			writeFileSync(join(testDir, 'package.json'), JSON.stringify({
				name: 'test-project',
				version: '1.0.0',
				dependencies: {
					'svelte': '^4.0.0',
					'tailwindcss': '^3.3.0'
				},
				devDependencies: {
					'vitest': '^1.0.0',
					'typescript': '^5.0.0'
				}
			}));
		});

		it('should get dependencies', () => {
			const service = new DependencyService(testDir);
			const deps = service.getDependencies();

			expect(deps.production).toHaveLength(2);
			expect(deps.development).toHaveLength(2);
			expect(deps.production.some(d => d.name === 'svelte')).toBe(true);
		});

		it('should check if dependency exists', () => {
			const service = new DependencyService(testDir);

			expect(service.isDependencyInstalled('svelte')).toBe(true);
			expect(service.isDependencyInstalled('non-existent')).toBe(false);
		});
	});
});