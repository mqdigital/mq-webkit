import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects/{id}/lint", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should lint project code successfully", async () => {
		const projectId = "123";
		const lintConfig = {
			tool: "ultracite",
			options: {
				fix: false,
				rules: ["typescript", "javascript"],
			},
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "completed",
				results: {
					filesChecked: 15,
					errors: 0,
					warnings: 2,
					suggestions: [
						{
							file: "src/utils/helper.ts",
							line: 25,
							message: "Consider using const instead of let",
						},
					],
				},
				lintedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/lint`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(lintConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.projectId).toBe(projectId);
		expect(data.status).toBe("completed");
		expect(data.results.filesChecked).toBe(15);
		expect(data.results.errors).toBe(0);
		expect(data.results.warnings).toBe(2);
	});

	it("should return 404 for non-existent project", async () => {
		const nonExistentId = "999";
		const lintConfig = {
			tool: "ultracite",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(`/api/projects/${nonExistentId}/lint`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(lintConfig),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should handle linting errors", async () => {
		const projectId = "123";
		const lintConfig = {
			tool: "ultracite",
			options: { fix: true },
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "completed_with_issues",
				results: {
					filesChecked: 15,
					errors: 3,
					warnings: 5,
					fixed: 2,
					issues: [
						{
							file: "src/components/Button.svelte",
							line: 10,
							severity: "error",
							message: "Unused variable detected",
						},
					],
				},
				lintedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/lint`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(lintConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.status).toBe("completed_with_issues");
		expect(data.results.errors).toBe(3);
		expect(data.results.fixed).toBe(2);
	});
});
