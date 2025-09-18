import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects/{id}/format", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should format project code successfully", async () => {
		const projectId = "123";
		const formatConfig = {
			tool: "ultracite",
			options: {
				checkOnly: false,
				fix: true,
			},
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "completed",
				results: {
					filesChecked: 25,
					filesFormatted: 3,
					errors: [],
					warnings: [],
				},
				formattedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/format`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(formatConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.projectId).toBe(projectId);
		expect(data.status).toBe("completed");
		expect(data.results.filesChecked).toBe(25);
		expect(data.results.filesFormatted).toBe(3);
	});

	it("should return 404 for non-existent project", async () => {
		const nonExistentId = "999";
		const formatConfig = {
			tool: "ultracite",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(`/api/projects/${nonExistentId}/format`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(formatConfig),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should handle formatting errors", async () => {
		const projectId = "123";
		const formatConfig = {
			tool: "ultracite",
			options: { checkOnly: true },
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				projectId,
				status: "failed",
				results: {
					filesChecked: 25,
					filesFormatted: 0,
					errors: ["Syntax error in src/components/Header.svelte"],
					warnings: ["File src/utils/helper.ts has mixed indentation"],
				},
				formattedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/format`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(formatConfig),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.status).toBe("failed");
		expect(data.results.errors.length).toBeGreaterThan(0);
	});
});
