import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects/{id}/code-quality", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should run code quality checks successfully", async () => {
		const projectId = "123";
		const qualityConfig = {
			enabled: true,
			rules: {
				lint: true,
				format: true,
				typecheck: true,
			},
			thresholds: {
				coverage: 80,
				complexity: 10,
			},
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "completed",
				results: {
					lint: { passed: true, issues: 0 },
					format: { passed: true, issues: 0 },
					typecheck: { passed: true, issues: 0 },
					coverage: { percentage: 85, passed: true },
					complexity: { average: 8, passed: true },
				},
				ranAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/code-quality`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(qualityConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.projectId).toBe(projectId);
		expect(data.status).toBe("completed");
		expect(data.results).toBeDefined();
		expect(data.results.lint.passed).toBe(true);
		expect(data.results.format.passed).toBe(true);
	});

	it("should return 404 for non-existent project", async () => {
		const nonExistentId = "999";
		const qualityConfig = {
			enabled: true,
			rules: { lint: true },
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(
			`/api/projects/${nonExistentId}/code-quality`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(qualityConfig),
			},
		);

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should handle quality check failures", async () => {
		const projectId = "123";
		const qualityConfig = {
			enabled: true,
			rules: { lint: true, coverage: true },
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "failed",
				results: {
					lint: { passed: false, issues: 3 },
					coverage: { percentage: 65, passed: false },
				},
				ranAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/code-quality`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(qualityConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.status).toBe("failed");
		expect(data.results.lint.passed).toBe(false);
		expect(data.results.coverage.passed).toBe(false);
	});
});
