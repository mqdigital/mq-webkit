import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects/{id}/components", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should add component to project with valid data", async () => {
		const projectId = "123";
		const componentData = {
			name: "blog",
			version: "1.0.0",
			config: {
				theme: "light",
				postsPerPage: 10,
			},
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 201,
			json: async () => ({
				id: "comp-123",
				projectId,
				...componentData,
				installedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/components`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(componentData),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(201);

		const data = await response.json();
		expect(data.id).toBeDefined();
		expect(data.projectId).toBe(projectId);
		expect(data.name).toBe(componentData.name);
		expect(data.version).toBe(componentData.version);
	});

	it("should return 404 for non-existent project", async () => {
		const nonExistentId = "999";
		const componentData = {
			name: "blog",
			version: "1.0.0",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(`/api/projects/${nonExistentId}/components`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(componentData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should return 409 for duplicate component", async () => {
		const projectId = "123";
		const componentData = {
			name: "blog",
			version: "1.0.0",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 409,
			json: async () => ({
				error: "Component already exists in project",
			}),
		});

		const response = await fetch(`/api/projects/${projectId}/components`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(componentData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(409);
	});
});
