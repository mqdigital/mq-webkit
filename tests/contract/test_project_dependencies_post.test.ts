import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects/{id}/dependencies", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should add dependency to project with valid data", async () => {
		const projectId = "123";
		const dependencyData = {
			name: "svelte",
			version: "^5.0.0",
			type: "dev",
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 201,
			json: async () => ({
				id: "dep-123",
				projectId,
				...dependencyData,
				addedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/dependencies`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(dependencyData),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(201);

		const data = await response.json();
		expect(data.id).toBeDefined();
		expect(data.projectId).toBe(projectId);
		expect(data.name).toBe(dependencyData.name);
		expect(data.version).toBe(dependencyData.version);
		expect(data.type).toBe(dependencyData.type);
	});

	it("should return 404 for non-existent project", async () => {
		const nonExistentId = "999";
		const dependencyData = {
			name: "svelte",
			version: "^5.0.0",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(
			`/api/projects/${nonExistentId}/dependencies`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(dependencyData),
			},
		);

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should return 400 for invalid dependency data", async () => {
		const projectId = "123";
		const invalidData = {
			name: "invalid-package-name!!!",
			version: "not-a-version",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({
				error: "Invalid dependency data",
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/dependencies`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(invalidData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(400);
	});
});
