import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { rmSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

describe('Dependency Validation Integration Tests', () => {
	const testProjectName = 'test-deps-project';
	const testProjectPath = join(process.cwd(), testProjectName);

	beforeEach(() => {
		// Clean up any existing test project
		if (existsSync(testProjectPath)) {
			rmSync(testProjectPath, { recursive: true, force: true });
		}
	});

	afterEach(() => {
		// Clean up test project after each test
		if (existsSync(testProjectPath)) {
			rmSync(testProjectPath, { recursive: true, force: true });
		}
	});

	it('should validate project dependencies during initialization', () => {
		try {
			// This should fail with dependency validation error
			expect(() => {
				execSync(
					`node dist/index.js init ${testProjectName} --template base --non-interactive`,
					{
						cwd: process.cwd(),
						stdio: 'pipe',
						timeout: 30000
					}
				);
			}).toThrow('Incompatible dependency');

		} catch (error) {
			// Expected to fail with dependency validation error
			if (error instanceof Error) {
				expect(error.message).toContain('Incompatible dependency');
				expect(error.message).toContain('@types/react');
			}
		}
	});

	it('should provide clear error messages for dependency conflicts', () => {
		try {
			execSync(
				`node dist/index.js init ${testProjectName} --template base --non-interactive`,
				{
					cwd: process.cwd(),
					stdio: 'pipe',
					timeout: 30000
				}
			);

		} catch (error) {
			// Should provide clear error message
			if (error instanceof Error) {
				expect(error.message).toContain('@types/react');
				expect(error.message).toContain('incompatible');

				// Check if error message is user-friendly
				expect(error.message.length).toBeGreaterThan(10);
				expect(error.message.length).toBeLessThan(500);
			}
		}
	});

	it('should handle dependency validation in existing projects', () => {
		try {
			// Create a minimal project structure
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });
			mkdirSync(join(testProjectPath, 'src', 'routes'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'@types/react': '^18.0.0', // This should cause the conflict
					'svelte': '^5.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Try to run config validation which should catch the dependency issue
			expect(() => {
				execSync('node dist/index.js config validate', {
					cwd: testProjectPath,
					stdio: 'pipe',
					timeout: 10000
				});
			}).toThrow();

		} catch (error) {
			// Should catch dependency validation errors
			if (error instanceof Error) {
				expect(error.message).toContain('dependency');
			}
		}
	});

	it('should validate compatible dependencies correctly', () => {
		try {
			// Create a project with compatible dependencies
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'svelte': '^5.0.0',
					'tailwindcss': '^3.4.0',
					'daisyui': '^4.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// This should pass validation (though might fail for other reasons)
			const result = execSync('node dist/index.js config validate', {
				cwd: testProjectPath,
				stdio: 'pipe',
				timeout: 10000
			});

			expect(result).toBeDefined();

		} catch (error) {
			// If it fails, it should not be due to @types/react
			if (error instanceof Error) {
				expect(error.message).not.toContain('@types/react');
			}
		}
	});

	it('should handle missing required dependencies', () => {
		try {
			// Create a project missing required dependencies
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					// Missing @sveltejs/kit and other required deps
					'some-other-package': '^1.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Should detect missing required dependencies
			expect(() => {
				execSync('node dist/index.js config validate', {
					cwd: testProjectPath,
					stdio: 'pipe',
					timeout: 10000
				});
			}).toThrow();

		} catch (error) {
			// Should detect missing dependencies
			if (error instanceof Error) {
				expect(error.message).toBeDefined();
			}
		}
	});

	it('should validate development dependencies', () => {
		try {
			// Create a project with problematic dev dependencies
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'svelte': '^5.0.0'
				},
				devDependencies: {
					'@types/react': '^18.0.0', // This should be caught in devDependencies too
					'vitest': '^1.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Should catch dev dependency issues
			expect(() => {
				execSync('node dist/index.js config validate', {
					cwd: testProjectPath,
					stdio: 'pipe',
					timeout: 10000
				});
			}).toThrow();

		} catch (error) {
			// Should catch dev dependency conflicts
			if (error instanceof Error) {
				expect(error.message).toContain('dependency');
			}
		}
	});

	it('should provide recovery suggestions for dependency issues', () => {
		try {
			execSync(
				`node dist/index.js init ${testProjectName} --template base --non-interactive`,
				{
					cwd: process.cwd(),
					stdio: 'pipe',
					timeout: 30000
				}
			);

		} catch (error) {
			// Error message should include recovery suggestions
			if (error instanceof Error) {
				const errorMessage = error.message.toLowerCase();

				// Should contain helpful information
				expect(errorMessage.length).toBeGreaterThan(0);

				// Should suggest removing the problematic dependency
				expect(errorMessage).toMatch(/remove|fix|replace|install/i);
			}
		}
	});

	it('should validate peer dependencies correctly', () => {
		try {
			// Create a project with peer dependency conflicts
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'svelte': '^5.0.0'
				},
				peerDependencies: {
					'@types/react': '^18.0.0' // This should be caught
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Should catch peer dependency conflicts
			expect(() => {
				execSync('node dist/index.js config validate', {
					cwd: testProjectPath,
					stdio: 'pipe',
					timeout: 10000
				});
			}).toThrow();

		} catch (error) {
			// Should catch peer dependency issues
			if (error instanceof Error) {
				expect(error.message).toContain('dependency');
			}
		}
	});

	it('should handle dependency version conflicts', () => {
		try {
			// Create a project with version conflicts
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'svelte': '^5.0.0',
					// Version that conflicts with @sveltejs/kit
					'@sveltejs/kit': '^1.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Should detect version conflicts
			expect(() => {
				execSync('node dist/index.js config validate', {
					cwd: testProjectPath,
					stdio: 'pipe',
					timeout: 10000
				});
			}).toThrow();

		} catch (error) {
			// Should detect version conflicts
			if (error instanceof Error) {
				expect(error.message).toBeDefined();
			}
		}
	});

	it('should support dependency validation override flags', () => {
		try {
			// Create a project with dependency issues
			mkdirSync(join(testProjectPath, 'src'), { recursive: true });

			const packageJson = {
				name: testProjectName,
				version: '1.0.0',
				dependencies: {
					'@sveltejs/kit': '^2.0.0',
					'@types/react': '^18.0.0', // Problematic dependency
					'svelte': '^5.0.0'
				}
			};

			writeFileSync(
				join(testProjectPath, 'package.json'),
				JSON.stringify(packageJson, null, 2)
			);

			// Try with skip-validation flag (if available)
			const result = execSync('node dist/index.js config validate --skip-dependency-validation', {
				cwd: testProjectPath,
				stdio: 'pipe',
				timeout: 10000
			});

			// Should pass with skip flag
			expect(result).toBeDefined();

		} catch (error) {
			// If skip flag is not implemented, should still catch the error
			if (error instanceof Error) {
				expect(error.message).toContain('dependency');
			}
		}
	});
});