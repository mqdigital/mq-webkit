import { vi } from "vitest";
import { mkdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

// Mock global console for cleaner test output
global.console = {
	...console,
	// Uncomment to ignore a specific log level
	// log: vi.fn(),
	// error: vi.fn(),
	// warn: vi.fn(),
	// info: vi.fn(),
	// Uncomment to ignore specific console methods during tests
	// log: vi.fn(),
	// debug: vi.fn(),
	// info: vi.fn(),
	// warn: vi.fn(),
	// error: vi.fn(),
};

// Setup global test utilities
global.describe = describe;
global.it = it;
global.test = test;
global.expect = expect;
global.vi = vi;

// Setup test environment
export const setupTestEnvironment = () => {
	// Setup test directories
	const testTempDir = join(process.cwd(), "test-temp");
	if (existsSync(testTempDir)) {
		rmSync(testTempDir, { recursive: true, force: true });
	}
	mkdirSync(testTempDir, { recursive: true });
};

// Cleanup test environment
export const cleanupTestEnvironment = () => {
	const testTempDir = join(process.cwd(), "test-temp");
	if (existsSync(testTempDir)) {
		rmSync(testTempDir, { recursive: true, force: true });
	}
};

// Mock child_process execSync for testing
export const mockExecSync = (output: string = "Success") => {
	const mockExec = vi.spyOn(require("child_process"), "execSync");
	mockExec.mockImplementation(() => Buffer.from(output));
	return mockExec;
};

// Create mock package.json
export const createMockPackageJson = (dir: string, dependencies = {}, devDependencies = {}) => {
	const { writeFileSync } = require("fs");
	const { join } = require("path");

	writeFileSync(join(dir, "package.json"), JSON.stringify({
		name: "test-project",
		version: "1.0.0",
		scripts: {
			dev: "vite dev",
			build: "vite build",
			test: "vitest",
		},
		dependencies,
		devDependencies,
	}, null, 2));
};

// Mock file system operations
export const mockFileSystem = () => {
	const mockFs = {
		existsSync: vi.fn(),
		mkdirSync: vi.fn(),
		readFileSync: vi.fn(),
		writeFileSync: vi.fn(),
		copyFileSync: vi.fn(),
		rmSync: vi.fn(),
	};

	vi.mock("node:fs", () => mockFs);
	return mockFs;
};

// Mock path operations
export const mockPath = () => {
	const mockPathModule = {
		join: vi.fn((...args) => args.join("/")),
		resolve: vi.fn((...args) => args.join("/")),
		dirname: vi.fn((path) => path.split("/").slice(0, -1).join("/")),
		basename: vi.fn((path) => path.split("/").pop()),
		extname: vi.fn((path) => path.includes(".") ? path.split(".").pop() : ""),
	};

	vi.mock("node:path", () => mockPathModule);
	return mockPathModule;
};

// Global test setup
beforeEach(() => {
	setupTestEnvironment();
});

afterEach(() => {
	cleanupTestEnvironment();
	vi.clearAllMocks();
});
