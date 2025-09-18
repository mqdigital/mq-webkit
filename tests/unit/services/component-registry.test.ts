import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentRegistry } from '../../../src/services/component-registry';
import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'fs-extra';
import { join } from 'path';

describe('ComponentRegistry', () => {
	let componentRegistry: ComponentRegistry;
	let testDir: string;
	let registryPath: string;

	beforeEach(() => {
		// Create test directory
		testDir = join(process.cwd(), 'test-registry-' + Date.now());
		mkdirSync(testDir, { recursive: true });

		// Create .webkit directory
		const webkitDir = join(testDir, '.webkit');
		mkdirSync(webkitDir, { recursive: true });

		registryPath = join(webkitDir, 'component-registry.json');

		componentRegistry = new ComponentRegistry(testDir);
	});

	afterEach(() => {
		// Clean up test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
		vi.clearAllMocks();
	});

	describe('constructor', () => {
		it('should create component registry with default path', () => {
			const registry = new ComponentRegistry();
			expect(registry).toBeDefined();
		});

		it('should create component registry with custom path', () => {
			const registry = new ComponentRegistry(testDir);
			expect(registry).toBeDefined();
		});
	});

	describe('registerComponent', () => {
		it('should register a component successfully', async () => {
			const componentData = {
				id: 'test-button',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {
					onClick: { type: 'function', required: false },
					variant: { type: 'string', default: 'primary' }
				},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			const result = await componentRegistry.registerComponent(componentData);

			expect(result.success).toBe(true);
			expect(result.component).toEqual(componentData);

			// Verify file was created
			expect(existsSync(registryPath)).toBe(true);
			const registryData = JSON.parse(readFileSync(registryPath, 'utf-8'));
			expect(registryData.components).toContainEqual(componentData);
		});

		it('should handle file write error', async () => {
			const componentData = {
				id: 'test-button',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			// Mock existsSync to return false for directory creation
			vi.spyOn(componentRegistry as any, 'ensureRegistryDirectory').mockRejectedValueOnce(new Error('Failed to create directory'));

			const result = await componentRegistry.registerComponent(componentData);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Failed to register component');
		});

		it('should validate required fields', async () => {
			const componentData = {
				id: '',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			const result = await componentRegistry.registerComponent(componentData);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Component ID is required');
		});
	});

	describe('getComponentById', () => {
		it('should return component by ID', async () => {
			const componentData = {
				id: 'test-button',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			// Register component first
			await componentRegistry.registerComponent(componentData);

			const component = await componentRegistry.getComponentById('test-button');

			expect(component).toEqual(componentData);
		});

		it('should return null for non-existent component', async () => {
			const component = await componentRegistry.getComponentById('non-existent');

			expect(component).toBeNull();
		});

		it('should handle read error', async () => {
			// Mock file read error
			vi.spyOn(componentRegistry as any, 'readRegistry').mockRejectedValueOnce(new Error('Read error'));

			const component = await componentRegistry.getComponentById('test-button');

			expect(component).toBeNull();
		});
	});

	describe('searchComponents', () => {
		it('should search components by query', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const results = await componentRegistry.searchComponents('button');

			expect(results).toHaveLength(1);
			expect(results[0].id).toBe('test-button');
		});

		it('should search components by category', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const results = await componentRegistry.searchComponents('', 'ui');

			expect(results).toHaveLength(1);
			expect(results[0].id).toBe('test-button');
		});

		it('should return all components when no query provided', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const results = await componentRegistry.searchComponents('');

			expect(results).toHaveLength(2);
		});
	});

	describe('listComponents', () => {
		it('should list all components', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const results = await componentRegistry.listComponents();

			expect(results).toHaveLength(2);
			expect(results.map(c => c.id)).toEqual(['test-button', 'test-input']);
		});

		it('should return empty array when no components', async () => {
			const results = await componentRegistry.listComponents();

			expect(results).toHaveLength(0);
		});
	});

	describe('updateComponent', () => {
		it('should update existing component', async () => {
			const componentData = {
				id: 'test-button',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			// Register component first
			await componentRegistry.registerComponent(componentData);

			const updatedData = {
				...componentData,
				name: 'Updated Button',
				description: 'An updated button component'
			};

			const result = await componentRegistry.updateComponent('test-button', updatedData);

			expect(result.success).toBe(true);
			expect(result.component).toEqual(updatedData);

			// Verify update
			const component = await componentRegistry.getComponentById('test-button');
			expect(component?.name).toBe('Updated Button');
		});

		it('should return error for non-existent component', async () => {
			const updatedData = {
				id: 'test-button',
				name: 'Updated Button',
				category: 'ui',
				description: 'An updated button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			const result = await componentRegistry.updateComponent('non-existent', updatedData);

			expect(result.success).toBe(false);
			expect(result.error).toContain('Component not found');
		});
	});

	describe('deleteComponent', () => {
		it('should delete existing component', async () => {
			const componentData = {
				id: 'test-button',
				name: 'Button',
				category: 'ui',
				description: 'A test button component',
				filePath: '/src/components/Button.svelte',
				props: {},
				slots: ['default'],
				events: ['click'],
				examples: []
			};

			// Register component first
			await componentRegistry.registerComponent(componentData);

			const result = await componentRegistry.deleteComponent('test-button');

			expect(result.success).toBe(true);

			// Verify deletion
			const component = await componentRegistry.getComponentById('test-button');
			expect(component).toBeNull();
		});

		it('should return error for non-existent component', async () => {
			const result = await componentRegistry.deleteComponent('non-existent');

			expect(result.success).toBe(false);
			expect(result.error).toContain('Component not found');
		});
	});

	describe('getComponentsByCategory', () => {
		it('should return components by category', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const results = await componentRegistry.getComponentsByCategory('ui');

			expect(results).toHaveLength(1);
			expect(results[0].id).toBe('test-button');
		});
	});

	describe('getComponentStats', () => {
		it('should return component statistics', async () => {
			const components = [
				{
					id: 'test-button',
					name: 'Button',
					category: 'ui',
					description: 'A test button component',
					filePath: '/src/components/Button.svelte',
					props: {},
					slots: ['default'],
					events: ['click'],
					examples: []
				},
				{
					id: 'test-input',
					name: 'Input',
					category: 'forms',
					description: 'A test input component',
					filePath: '/src/components/Input.svelte',
					props: {},
					slots: [],
					events: ['input', 'change'],
					examples: []
				}
			];

			// Register components
			for (const component of components) {
				await componentRegistry.registerComponent(component);
			}

			const stats = await componentRegistry.getComponentStats();

			expect(stats.total).toBe(2);
			expect(stats.byCategory.ui).toBe(1);
			expect(stats.byCategory.forms).toBe(1);
		});
	});
});