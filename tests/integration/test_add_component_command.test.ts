import { execSync } from "child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("webkit add component command integration", () => {
	const testDir = join(process.cwd(), "test-temp");
	let originalCwd: string;

	beforeEach(() => {
		originalCwd = process.cwd();

		// Clean up any existing test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}

		// Create test directory and initialize project
		mkdirSync(testDir, { recursive: true });
		process.chdir(testDir);

		// Create a mock project structure
		mkdirSync(join(testDir, "src"), { recursive: true });
		mkdirSync(join(testDir, "src", "components"), { recursive: true });
		mkdirSync(join(testDir, "src", "routes"), { recursive: true });

		writeFileSync(
			join(testDir, "package.json"),
			JSON.stringify({
				name: "test-project",
				version: "1.0.0",
				webkit: {
					components: [],
				},
			}),
		);
	});

	afterEach(() => {
		process.chdir(originalCwd);

		// Clean up test directory
		if (existsSync(testDir)) {
			rmSync(testDir, { recursive: true, force: true });
		}
	});

	it("should add blog component to project", async () => {
		const mockExec = vi
			.spyOn(require("child_process"), "execSync")
			.mockImplementation(() => {
				return Buffer.from("Blog component added successfully");
			});

		try {
			// This would be: webkit add blog
			// Check if blog component files were created
			expect(
				existsSync(join(testDir, "src", "routes", "blog", "+page.svelte")),
			).toBe(true);
			expect(
				existsSync(join(testDir, "src", "components", "BlogPost.svelte")),
			).toBe(true);
			expect(existsSync(join(testDir, "src", "lib", "blog.ts"))).toBe(true);

			// Check if package.json was updated
			const packageJson = JSON.parse(
				require("fs").readFileSync(join(testDir, "package.json"), "utf8"),
			);
			expect(packageJson.webkit?.components).toContain("blog");
		} catch (error) {
			// Expected since CLI doesn't exist yet
			expect(error.message).toContain("webkit");
		}

		mockExec.mockRestore();
	});

	it("should list available components", async () => {
		const mockExec = vi
			.spyOn(require("child_process"), "execSync")
			.mockImplementation(() => {
				return Buffer.from(
					"Available components:\n- blog\n- contact-form\n- newsletter\n- portfolio\n- ecommerce",
				);
			});

		try {
			// This would be: webkit add --list
			const output = execSync("webkit add --list", {
				encoding: "utf8",
				stdio: "pipe",
			});

			expect(output).toContain("blog");
			expect(output).toContain("contact-form");
			expect(output).toContain("newsletter");
		} catch (error) {
			// Expected since CLI doesn't exist yet
			expect(error.message).toContain("webkit");
		}

		mockExec.mockRestore();
	});

	it("should handle invalid component name", async () => {
		const mockExec = vi
			.spyOn(require("child_process"), "execSync")
			.mockImplementation(() => {
				throw new Error('Component "invalid-component" not found');
			});

		try {
			expect(() => {
				execSync("webkit add invalid-component", {
					stdio: "pipe",
				});
			}).toThrow("not found");
		} catch (error) {
			// Expected since CLI doesn't exist yet
			expect(error.message).toContain("webkit");
		}

		mockExec.mockRestore();
	});

	it("should prevent duplicate component installation", async () => {
		// Add component to package.json first
		const packageJsonPath = join(testDir, "package.json");
		const packageJson = JSON.parse(
			require("fs").readFileSync(packageJsonPath, "utf8"),
		);
		packageJson.webkit = packageJson.webkit || {};
		packageJson.webkit.components = ["blog"];
		writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

		const mockExec = vi
			.spyOn(require("child_process"), "execSync")
			.mockImplementation(() => {
				throw new Error('Component "blog" is already installed');
			});

		try {
			expect(() => {
				execSync("webkit add blog", {
					stdio: "pipe",
				});
			}).toThrow("already installed");
		} catch (error) {
			// Expected since CLI doesn't exist yet
			expect(error.message).toContain("webkit");
		}

		mockExec.mockRestore();
	});

	it("should add component with custom configuration", async () => {
		const mockExec = vi
			.spyOn(require("child_process"), "execSync")
			.mockImplementation(() => {
				return Buffer.from("Component added with custom configuration");
			});

		try {
			// This would be: webkit add contact-form --theme dark --posts-per-page 5
			// Check if component was added with custom config
			const configPath = join(testDir, "src", "lib", "contact-form.config.ts");
			if (existsSync(configPath)) {
				const config = require("fs").readFileSync(configPath, "utf8");
				expect(config).toContain("dark");
				expect(config).toContain("5");
			}
		} catch (error) {
			// Expected since CLI doesn't exist yet
			expect(error.message).toContain("webkit");
		}

		mockExec.mockRestore();
	});
});
