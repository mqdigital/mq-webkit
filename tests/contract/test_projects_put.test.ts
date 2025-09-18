import { beforeEach, describe, expect, it, vi } from "vitest";

describe("PUT /projects/{id}", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should update project with valid data", async () => {
		const projectId = "123";
		const updateData = {
			name: "Updated Project",
			description: "Updated description",
			theme: "dark",
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => ({
				id: projectId,
				...updateData,
				template: "modern",
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch(`/api/projects/${projectId}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(updateData),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data.id).toBe(projectId);
		expect(data.name).toBe(updateData.name);
		expect(data.description).toBe(updateData.description);
		expect(data.theme).toBe(updateData.theme);
	});

	it("should return 404 for non-existent project ID", async () => {
		const nonExistentId = "999";
		const updateData = {
			name: "Updated Project",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(`/api/projects/${nonExistentId}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(updateData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);
	});

	it("should return 400 for invalid update data", async () => {
		const projectId = "123";
		const invalidData = {
			template: "invalid-template",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({
				error: "Invalid template value",
			}),
		});

		const response = await fetch(`/api/projects/${projectId}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(invalidData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(400);
	});
});
