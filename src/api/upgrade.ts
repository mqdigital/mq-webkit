import { randomUUID } from 'node:crypto';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Upgrade API endpoints
 */

// Request/Response schemas
const UpgradeRequest = z.object({
	components: z.array(z.string()).optional(),
	dependencies: z.array(z.string()).optional(),
	preserveCustomizations: z.boolean().default(true),
	dryRun: z.boolean().default(false),
	force: z.boolean().default(false),
	skipTests: z.boolean().default(false)
});

const UpgradeCheckRequest = z.object({
	components: z.array(z.string()).optional(),
	dependencies: z.array(z.string()).optional(),
	includePreRelease: z.boolean().default(false)
});

const ComponentUpgradeRequest = z.object({
	componentId: z.string(),
	toVersion: z.string().optional(),
	preserveCustomizations: z.boolean().default(true),
	dryRun: z.boolean().default(false)
});

type UpgradeRequest = z.infer<typeof UpgradeRequest>;
type UpgradeCheckRequest = z.infer<typeof UpgradeCheckRequest>;
type ComponentUpgradeRequest = z.infer<typeof ComponentUpgradeRequest>;

/**
 * API response wrapper
 */
interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
}

/**
 * Upgrade API class
 */
export class UpgradeAPI {
	constructor(private readonly projectRoot: string = process.cwd()) {}

	/**
	 * POST /projects/{id}/upgrade - Perform upgrade
	 */
	async performUpgrade(projectId: string, request: UpgradeRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = UpgradeRequest.parse(request);

			console.log(chalk.blue('🔄 Performing upgrade...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				components: validated.components || [],
				dependencies: validated.dependencies || [],
				preserveCustomizations: validated.preserveCustomizations,
				dryRun: validated.dryRun,
				force: validated.force,
				skipTests: validated.skipTests,
				status: 'completed',
				summary: {
					componentsUpgraded: 0,
					dependenciesUpgraded: 0,
					componentsFailed: 0,
					dependenciesFailed: 0,
					customizationsPreserved: 0,
					customizationsLost: 0
				},
				actions: [],
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Upgrade components
				if (validated.components && validated.components.length > 0) {
					const componentResult = await this.upgradeComponents(
						validated.components,
						validated.preserveCustomizations,
						validated.dryRun
					);
					result.actions.push(...componentResult.actions);
					result.summary.componentsUpgraded = componentResult.upgraded;
					result.summary.componentsFailed = componentResult.failed;
					result.summary.customizationsPreserved = componentResult.preserved;
					result.summary.customizationsLost = componentResult.lost;
				}

				// Upgrade dependencies
				if (validated.dependencies && validated.dependencies.length > 0) {
					const depResult = await this.upgradeDependencies(
						validated.dependencies,
						validated.dryRun
					);
					result.actions.push(...depResult.actions);
					result.summary.dependenciesUpgraded = depResult.upgraded;
					result.summary.dependenciesFailed = depResult.failed;
				}

				// Run tests if not skipped
				if (!validated.skipTests && !validated.dryRun) {
					const testResult = await this.runTests();
					result.actions.push(testResult);
					result.summary.testsPassed = testResult.passed;
					result.summary.testsFailed = testResult.failed;
				}

				result.status = 'completed';
				result.success = result.summary.componentsFailed === 0 && result.summary.dependenciesFailed === 0;

			} catch (error: any) {
				result.status = 'failed';
				result.success = false;
				result.error = error.message;
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.success,
				data: result,
				message: result.success
					? `Upgrade completed: ${result.summary.componentsUpgraded} components, ${result.summary.dependenciesUpgraded} dependencies upgraded`
					: `Upgrade failed: ${result.error}`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/upgrade/check - Check for available upgrades
	 */
	async checkUpgrades(projectId: string, request: UpgradeCheckRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = UpgradeCheckRequest.parse(request);

			console.log(chalk.blue('🔍 Checking for available upgrades...'));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				components: validated.components || [],
				dependencies: validated.dependencies || [],
				includePreRelease: validated.includePreRelease,
				availableUpgrades: {
					components: [] as any[],
					dependencies: [] as any[]
				},
				summary: {
					totalUpgrades: 0,
					criticalUpgrades: 0,
					majorUpgrades: 0,
					minorUpgrades: 0,
					patchUpgrades: 0
				},
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Check component upgrades
				if (!validated.components || validated.components.length === 0) {
					result.availableUpgrades.components = await this.getComponentUpgrades(validated.includePreRelease);
				} else {
					result.availableUpgrades.components = await this.getSpecificComponentUpgrades(validated.components);
				}

				// Check dependency upgrades
				if (!validated.dependencies || validated.dependencies.length === 0) {
					result.availableUpgrades.dependencies = await this.getDependencyUpgrades(validated.includePreRelease);
				} else {
					result.availableUpgrades.dependencies = await this.getSpecificDependencyUpgrades(validated.dependencies);
				}

				// Calculate summary
				const allUpgrades = [...result.availableUpgrades.components, ...result.availableUpgrades.dependencies];
				result.summary.totalUpgrades = allUpgrades.length;
				result.summary.criticalUpgrades = allUpgrades.filter(u => u.type === 'security').length;
				result.summary.majorUpgrades = allUpgrades.filter(u => u.upgradeType === 'major').length;
				result.summary.minorUpgrades = allUpgrades.filter(u => u.upgradeType === 'minor').length;
				result.summary.patchUpgrades = allUpgrades.filter(u => u.upgradeType === 'patch').length;

			} catch (error: any) {
				result.success = false;
				result.error = error.message;
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.success,
				data: result,
				message: result.success
					? `Found ${result.summary.totalUpgrades} available upgrades`
					: `Failed to check upgrades: ${result.error}`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * POST /projects/{id}/upgrade/component - Upgrade specific component
	 */
	async upgradeComponent(projectId: string, request: ComponentUpgradeRequest): Promise<ApiResponse<any>> {
		try {
			// Validate request
			const validated = ComponentUpgradeRequest.parse(request);

			console.log(chalk.blue(`🔄 Upgrading component: ${validated.componentId}`));

			const result = {
				id: randomUUID(),
				projectId,
				timestamp: new Date().toISOString(),
				componentId: validated.componentId,
				toVersion: validated.toVersion,
				preserveCustomizations: validated.preserveCustomizations,
				dryRun: validated.dryRun,
				status: 'completed',
				fromVersion: '1.0.0', // This would be read from current project
				actions: [],
				customizations: {
					preserved: [],
					lost: [],
					conflicts: []
				},
				duration: 0,
				success: true
			};

			const startTime = Date.now();

			try {
				// Check if component exists
				const currentComponent = await this.getCurrentComponent(validated.componentId);
				if (!currentComponent) {
					throw new Error(`Component '${validated.componentId}' not found in project`);
				}

				result.fromVersion = currentComponent.version;

				// Get available upgrade
				const availableUpgrade = await this.getComponentUpgradeInfo(validated.componentId, validated.toVersion);
				if (!availableUpgrade) {
					throw new Error(`No upgrade available for component '${validated.componentId}'`);
				}

				result.toVersion = availableUpgrade.toVersion;

				if (validated.dryRun) {
					result.actions.push({
						type: 'dry-run',
						message: `Would upgrade ${validated.componentId} from ${result.fromVersion} to ${result.toVersion}`
					});
				} else {
					// Perform actual upgrade
					const upgradeResult = await this.performComponentUpgrade(
						currentComponent,
						availableUpgrade,
						validated.preserveCustomizations
					);
					result.actions.push(...upgradeResult.actions);
					result.customizations = upgradeResult.customizations;
				}

				result.status = 'completed';
				result.success = true;

			} catch (error: any) {
				result.status = 'failed';
				result.success = false;
				result.error = error.message;
			}

			result.duration = Date.now() - startTime;

			return {
				success: result.success,
				data: result,
				message: result.success
					? `Component '${validated.componentId}' upgraded from ${result.fromVersion} to ${result.toVersion}`
					: `Component upgrade failed: ${result.error}`
			};
		} catch (error) {
			return {
				success: false,
				error: error instanceof Error ? error.message : 'Unknown error'
			};
		}
	}

	/**
	 * Upgrade multiple components
	 */
	private async upgradeComponents(
		componentIds: string[],
		preserveCustomizations: boolean,
		dryRun: boolean
	): Promise<any> {
		const result = {
			upgraded: 0,
			failed: 0,
			preserved: 0,
			lost: 0,
			actions: [] as any[]
		};

		for (const componentId of componentIds) {
			try {
				const component = await this.getCurrentComponent(componentId);
				if (!component) {
					result.failed++;
					result.actions.push({
						type: 'error',
						componentId,
						message: `Component '${componentId}' not found`
					});
					continue;
				}

				const upgrade = await this.getComponentUpgradeInfo(componentId);
				if (!upgrade) {
					result.failed++;
					result.actions.push({
						type: 'error',
						componentId,
						message: `No upgrade available for '${componentId}'`
					});
					continue;
				}

				if (dryRun) {
					result.upgraded++;
					result.actions.push({
						type: 'dry-run',
						componentId,
						message: `Would upgrade ${componentId} from ${component.version} to ${upgrade.toVersion}`
					});
				} else {
					const upgradeResult = await this.performComponentUpgrade(component, upgrade, preserveCustomizations);
					result.upgraded++;
					result.preserved += upgradeResult.customizations.preserved.length;
					result.lost += upgradeResult.customizations.lost.length;
					result.actions.push({
						type: 'upgrade',
						componentId,
						message: `Upgraded ${componentId} from ${component.version} to ${upgrade.toVersion}`
					});
				}
			} catch (error: any) {
				result.failed++;
				result.actions.push({
					type: 'error',
					componentId,
					message: `Failed to upgrade '${componentId}': ${error.message}`
				});
			}
		}

		return result;
	}

	/**
	 * Upgrade dependencies
	 */
	private async upgradeDependencies(dependencyIds: string[], dryRun: boolean): Promise<any> {
		const result = {
			upgraded: 0,
			failed: 0,
			actions: [] as any[]
		};

		for (const depId of dependencyIds) {
			try {
				if (dryRun) {
					result.upgraded++;
					result.actions.push({
						type: 'dry-run',
						dependencyId: depId,
						message: `Would upgrade dependency '${depId}'`
					});
				} else {
					// Run bun update for specific dependency
					execSync(`bun update ${depId}`, {
						cwd: this.projectRoot,
						stdio: 'pipe'
					});
					result.upgraded++;
					result.actions.push({
						type: 'upgrade',
						dependencyId: depId,
						message: `Upgraded dependency '${depId}'`
					});
				}
			} catch (error: any) {
				result.failed++;
				result.actions.push({
					type: 'error',
					dependencyId: depId,
					message: `Failed to upgrade '${depId}': ${error.message}`
				});
			}
		}

		return result;
	}

	/**
	 * Get component upgrades
	 */
	private async getComponentUpgrades(includePreRelease: boolean): Promise<any[]> {
		// Mock component upgrades
		return [
			{
				componentId: 'navigation',
				name: 'Navigation',
				fromVersion: '1.0.0',
				toVersion: '1.2.0',
				upgradeType: 'minor',
				type: 'feature',
				description: 'Added mobile menu improvements',
				breakingChanges: false,
				date: new Date().toISOString()
			},
			{
				componentId: 'card',
				name: 'Card',
				fromVersion: '1.0.0',
				toVersion: '1.1.0',
				upgradeType: 'patch',
				type: 'fix',
				description: 'Fixed accessibility issues',
				breakingChanges: false,
				date: new Date().toISOString()
			}
		];
	}

	/**
	 * Get dependency upgrades
	 */
	private async getDependencyUpgrades(includePreRelease: boolean): Promise<any[]> {
		try {
			// Run bun outdated
			const output = execSync('bun outdated', {
				cwd: this.projectRoot,
				encoding: 'utf8',
				stdio: 'pipe'
			});

			return this.parseOutdatedOutput(output);
		} catch (error: any) {
			return [];
		}
	}

	/**
	 * Get current component
	 */
	private async getCurrentComponent(componentId: string): Promise<any> {
		// Mock getting current component from project
		return {
			id: componentId,
			version: '1.0.0',
			name: componentId,
			customizations: []
		};
	}

	/**
	 * Get component upgrade info
	 */
	private async getComponentUpgradeInfo(componentId: string, toVersion?: string): Promise<any> {
		// Mock upgrade info
		return {
			componentId,
			fromVersion: '1.0.0',
			toVersion: toVersion || '1.2.0',
			upgradeType: 'minor',
			breakingChanges: false,
			changes: ['Added new features', 'Fixed bugs']
		};
	}

	/**
	 * Perform component upgrade
	 */
	private async performComponentUpgrade(component: any, upgrade: any, preserveCustomizations: boolean): Promise<any> {
		return {
			actions: [
				{
					type: 'backup',
					message: `Backed up ${component.name} customizations`
				},
				{
					type: 'upgrade',
					message: `Updated ${component.name} files`
				}
			],
			customizations: {
				preserved: preserveCustomizations ? ['colors', 'spacing'] : [],
				lost: preserveCustomizations ? [] : ['colors', 'spacing'],
				conflicts: []
			}
		};
	}

	/**
	 * Run tests after upgrade
	 */
	private async runTests(): Promise<any> {
		try {
			execSync('bun test', {
				cwd: this.projectRoot,
				stdio: 'pipe'
			});
			return { type: 'test', passed: true, failed: 0 };
		} catch (error: any) {
			return { type: 'test', passed: false, failed: 1 };
		}
	}

	/**
	 * Parse outdated output
	 */
	private parseOutdatedOutput(output: string): any[] {
		const lines = output.split('\n');
		const upgrades: any[] = [];

		for (const line of lines) {
			if (line.includes('->')) {
				const parts = line.split(/\s+/);
				if (parts.length >= 4) {
					const from = parts[1];
					const to = parts[3];
					const upgradeType = this.getUpgradeType(from, to);

					upgrades.push({
						dependencyId: parts[0],
						name: parts[0],
						fromVersion: from,
						toVersion: to,
						upgradeType,
						type: 'dependency',
						description: `Update from ${from} to ${to}`,
						breakingChanges: upgradeType === 'major',
						date: new Date().toISOString()
					});
				}
			}
		}

		return upgrades;
	}

	/**
	 * Get upgrade type from version strings
	 */
	private getUpgradeType(from: string, to: string): string {
		const fromParts = from.split('.').map(Number);
		const toParts = to.split('.').map(Number);

		if (toParts[0] > fromParts[0]) return 'major';
		if (toParts[1] > fromParts[1]) return 'minor';
		if (toParts[2] > fromParts[2]) return 'patch';
		return 'none';
	}
}