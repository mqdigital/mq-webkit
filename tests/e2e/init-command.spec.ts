import { expect, test } from '@playwright/test';

test.describe('webkit init command', () => {
	test('should initialize a new project with base template', async ({ page }) => {
		// Navigate to the test app
		await page.goto('/');

		// Click on the init command button or link
		await page.click('text=Initialize New Project');

		// Fill in project name
		await page.fill('input[name="projectName"]', 'test-e2e-project');

		// Select base template
		await page.selectOption('select[name="template"]', 'base');

		// Click initialize button
		await page.click('button:text("Initialize")');

		// Wait for success message
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Verify project structure was created
		await expect(page.locator('text=test-e2e-project')).toBeVisible();
		await expect(page.locator('text=src/')).toBeVisible();
		await expect(page.locator('text=package.json')).toBeVisible();
	});

	test('should initialize a new project with modern template', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'test-modern-project');
		await page.selectOption('select[name="template"]', 'modern');
		await page.click('button:text("Initialize")');

		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Verify modern template specific features
		await expect(page.locator('text=modern-layouts')).toBeVisible();
		await expect(page.locator('text=lucide-svelte')).toBeVisible();
	});

	test('should show validation error for invalid project name', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'invalid project name!');
		await page.click('button:text("Initialize")');

		await expect(page.locator('text=Project name must start with a letter')).toBeVisible();
	});

	test('should handle template selection', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Initialize New Project');

		// Verify all templates are available
		await expect(page.locator('option[value="base"]')).toBeVisible();
		await expect(page.locator('option[value="cms"]')).toBeVisible();
		await expect(page.locator('option[value="modern"]')).toBeVisible();

		// Select CMS template and verify description
		await page.selectOption('select[name="template"]', 'cms');
		await expect(page.locator('text=Payload CMS integration')).toBeVisible();
	});
});