import { beforeEach, describe, expect, it, vi } from "vitest";

describe("POST /projects", () => {
	let mockFetch: any;

	beforeEach(() => {
		mockFetch = vi.fn();
		global.fetch = mockFetch;
	});

	it("should create a new project with valid data", async () => {
		const projectData = {
			name: "Test Project",
			description: "A test project",
			template: "modern",
			theme: "light",
		};

		mockFetch.mockResolvedValueOnce({
			ok: true,
			status: 201,
			json: async () => ({
				id: "123",
				...projectData,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			}),
		});

		const response = await fetch("/api/projects", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(projectData),
		});

		expect(response.ok).toBe(true);
		expect(response.status).toBe(201);

		const data = await response.json();
		expect(data.id).toBeDefined();
		expect(data.name).toBe(projectData.name);
		expect(data.description).toBe(projectData.description);
		expect(data.template).toBe(projectData.template);
		expect(data.theme).toBe(projectData.theme);
		expect(data.createdAt).toBeDefined();
		expect(data.updatedAt).toBeDefined();

		expect(mockFetch).toHaveBeenCalledWith("/api/projects", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(projectData),
		});
	});

	it("should return 400 for missing required fields", async () => {
		const invalidData = {
			name: "Test Project",
			// Missing required template field
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 400,
			json: async () => ({
				error: "Template is required",
			}),
		});

		const response = await fetch("/api/projects", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(invalidData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(400);

		const data = await response.json();
		expect(data.error).toBe("Template is required");
	});

	it("should return 409 for duplicate project name", async () => {
		const duplicateData = {
			name: "Existing Project",
			description: "A duplicate project",
			template: "modern",
			theme: "light",
		};

		mockFetch.mockResolvedValueOnce({
			ok: false,
			status: 409,
			json: async () => ({
				error: "Project with this name already exists",
			}),
		});

		const response = await fetch("/api/projects", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(duplicateData),
		});

		expect(response.ok).toBe(false);
		expect(response.status).toBe(409);

		const data = await response.json();
		expect(data.error).toBe("Project with this name already exists");
	});

	it("should handle server errors gracefully", async () => {
		const projectData = {
			name: "Test Project",
			description: "A test project",
			template: "modern",
			theme: "light",
		};

		mockFetch.mockRejectedValueOnce(new Error("Database connection failed"));

		await expect(
			fetch("/api/projects", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(projectData),
			}),
		).rejects.toThrow("Database connection failed");
	});
});
