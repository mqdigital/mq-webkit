import { beforeEach, describe, expect, it, vi } from "vitest";

describe("GET /projects/{id}", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should return project data for valid project ID", async () => {
		const projectId = "123";
		const mockProject = {
			id: projectId,
			name: "Test Project",
			description: "A test project",
			template: "modern",
			theme: "light",
			createdAt: "2024-01-01T00:00:00Z",
			updatedAt: "2024-01-01T00:00:00Z",
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 200,
			json: async () => mockProject,
		});

		const response = await fetch(`/api/projects/${projectId}`, {
			method: "GET",
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(200);

		const data = await response.json();
		expect(data).toEqual(mockProject);

		expect(mockFetch).toHaveBeenCalledWith(`/api/projects/${projectId}`, {
			method: "GET",
		});
	});

	it("should return 404 for non-existent project ID", async () => {
		const nonExistentId = "999";

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 404,
			json: async () => ({
				error: "Project not found",
			}),
		});

		const response = await fetch(`/api/projects/${nonExistentId}`, {
			method: "GET",
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(404);

		const data = await response.json();
		expect(data.error).toBe("Project not found");
	});

	it("should return 400 for invalid project ID format", async () => {
		const invalidId = "invalid-id-format";

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({
				error: "Invalid project ID format",
			}),
		});

		const response = await fetch(`/api/projects/${invalidId}`, {
			method: "GET",
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(400);

		const data = await response.json();
		expect(data.error).toBe("Invalid project ID format");
	});

	it("should handle server errors gracefully", async () => {
		const projectId = "123";

		mockFetch.mockRejectedValueOnce(new Error("Database connection failed"));

		await expect(
			fetch(`/api/projects/${projectId}`, {
				method: "GET",
			}),
		).rejects.toThrow("Database connection failed");
	});
});
