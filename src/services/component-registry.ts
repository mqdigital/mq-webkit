import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import chalk from 'chalk';
import { Component } from '../models/component.js';

/**
 * Service for managing component registry and discovery
 */
export class ComponentRegistryService {
	private readonly registryPath: string;
	private readonly components: Map<string, Component> = new Map();

	constructor(projectRoot: string = process.cwd()) {
		this.registryPath = join(projectRoot, '.webkit', 'component-registry.json');
		this.loadRegistry();
	}

	/**
	 * Load component registry from disk
	 */
	private loadRegistry(): void {
		try {
			if (existsSync(this.registryPath)) {
				const content = readFileSync(this.registryPath, 'utf8');
				const data = JSON.parse(content);

				// Load components from registry
				if (data.components) {
					for (const comp of data.components) {
						this.components.set(comp.id, comp);
					}
				}

				console.log(chalk.green(`✅ Loaded ${this.components.size} components from registry`));
			} else {
				console.log(chalk.blue('📝 Creating new component registry'));
				this.saveRegistry();
			}
		} catch (error) {
			console.error(chalk.red('❌ Failed to load component registry:'), error);
			this.components.clear();
		}
	}

	/**
	 * Save component registry to disk
	 */
	private saveRegistry(): void {
		try {
			const registryDir = join(this.registryPath, '..');
			if (!existsSync(registryDir)) {
				mkdirSync(registryDir, { recursive: true });
			}

			const data = {
				version: '1.0.0',
				updatedAt: new Date().toISOString(),
				components: Array.from(this.components.values())
			};

			writeFileSync(this.registryPath, JSON.stringify(data, null, 2));
		} catch (error) {
			console.error(chalk.red('❌ Failed to save component registry:'), error);
		}
	}

	/**
	 * Register a new component
	 */
	registerComponent(component: Component): void {
		this.components.set(component.id, component);
		this.saveRegistry();
		console.log(chalk.green(`✅ Registered component: ${component.name}`));
	}

	/**
	 * Unregister a component
	 */
	unregisterComponent(componentId: string): boolean {
		if (this.components.has(componentId)) {
			const component = this.components.get(componentId);
			this.components.delete(componentId);
			this.saveRegistry();
			console.log(chalk.green(`✅ Unregistered component: ${component?.name}`));
			return true;
		}
		return false;
	}

	/**
	 * Get all registered components
	 */
	getAllComponents(): Component[] {
		return Array.from(this.components.values());
	}

	/**
	 * Get component by ID
	 */
	getComponentById(componentId: string): Component | undefined {
		return this.components.get(componentId);
	}

	/**
	 * Get components by category
	 */
	getComponentsByCategory(category: string): Component[] {
		return Array.from(this.components.values()).filter(comp => comp.category === category);
	}

	/**
	 * Get components by type
	 */
	getComponentsByType(type: string): Component[] {
		return Array.from(this.components.values()).filter(comp => comp.type === type);
	}

	/**
	 * Search components by name or description
	 */
	searchComponents(query: string): Component[] {
		const lowercaseQuery = query.toLowerCase();
		return Array.from(this.components.values()).filter(comp =>
			comp.name.toLowerCase().includes(lowercaseQuery) ||
			comp.description.toLowerCase().includes(lowercaseQuery)
		);
	}

	/**
	 * Check if a component is registered
	 */
	isComponentRegistered(componentId: string): boolean {
		return this.components.has(componentId);
	}

	/**
	 * Get component statistics
	 */
	getStatistics(): {
		total: number;
		byCategory: Record<string, number>;
		byType: Record<string, number>;
	} {
		const byCategory: Record<string, number> = {};
		const byType: Record<string, number> = {};

		for (const component of this.components.values()) {
			byCategory[component.category] = (byCategory[component.category] || 0) + 1;
			byType[component.type] = (byType[component.type] || 0) + 1;
		}

		return {
			total: this.components.size,
			byCategory,
			byType
		};
	}

	/**
	 * Clear the registry
	 */
	clearRegistry(): void {
		this.components.clear();
		this.saveRegistry();
		console.log(chalk.yellow('🗑️  Component registry cleared'));
	}
}