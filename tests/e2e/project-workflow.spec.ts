import { expect, test } from '@playwright/test';

test.describe('Complete Project Workflow', () => {
	test('should create complete project from initialization to deployment', async ({ page }) => {
		// Step 1: Initialize project
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'complete-workflow-project');
		await page.selectOption('select[name="template"]', 'modern');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Step 2: Add components
		await page.click('text=Manage Components');
		await page.click('text=navigation >> text=Add');
		await expect(page.locator('text=Navigation component added successfully')).toBeVisible();

		await page.click('text=Manage Components');
		await page.click('text=hero >> text=Add');
		await page.selectOption('select[name="variant"]', 'gradient');
		await page.click('button:text("Add Component")');
		await expect(page.locator('text=Hero component added successfully')).toBeVisible();

		await page.click('text=Manage Components');
		await page.click('text=card >> text=Add');
		await page.click('button:text("Add Component")');
		await expect(page.locator('text=Card component added successfully')).toBeVisible();

		// Step 3: Verify project structure
		await page.click('text=Project Structure');
		await expect(page.locator('text=src/lib/components/Navigation.svelte')).toBeVisible();
		await expect(page.locator('text=src/lib/components/Hero.svelte')).toBeVisible();
		await expect(page.locator('text=src/lib/components/Card.svelte')).toBeVisible();

		// Step 4: Check dependencies
		await page.click('text=Dependencies');
		await expect(page.locator('text=@sveltejs/kit')).toBeVisible();
		await expect(page.locator('text=svelte')).toBeVisible();
		await expect(page.locator('text=tailwindcss')).toBeVisible();
		await expect(page.locator('text=daisyui')).toBeVisible();

		// Step 5: Test build process
		await page.click('text=Build Project');
		await expect(page.locator('text=Building project...')).toBeVisible();
		await expect(page.locator('text=Build completed successfully')).toBeVisible();

		// Step 6: Preview project
		await page.click('text=Preview Project');
		await expect(page.locator('text=Project preview starting...')).toBeVisible();

		// Switch to preview tab
		const previewTab = await page.waitForSelector('text=Project Preview');
		await previewTab.click();

		// Verify preview content
		await expect(page.locator('text=Welcome to Modern WebKit Project')).toBeVisible();
		await expect(page.locator('text=Lightning Fast')).toBeVisible();
		await expect(page.locator('text=Beautiful Design')).toBeVisible();

		// Step 7: Test project functionality
		await page.click('button:text("Get Started")');
		await expect(page.locator('text=Get Started clicked!')).toBeVisible();

		// Test navigation
		await page.click('text=Features');
		await expect(page.locator('text=Modern Features')).toBeVisible();

		// Step 8: Run tests
		await page.click('text=Run Tests');
		await expect(page.locator('text=Running tests...')).toBeVisible();
		await expect(page.locator('text=All tests passed')).toBeVisible();

		// Step 9: Check code quality
		await page.click('text=Check Code Quality');
		await expect(page.locator('text=Running code quality checks...')).toBeVisible();
		await expect(page.locator('text=Code quality checks passed')).toBeVisible();

		// Step 10: Deploy project
		await page.click('text=Deploy Project');
		await expect(page.locator('text=Preparing deployment...')).toBeVisible();
		await expect(page.locator('text=Deployment configuration')).toBeVisible();

		// Select deployment target
		await page.selectOption('select[name="deployment"]', 'cloudflare');
		await page.click('button:text("Deploy")');
		await expect(page.locator('text=Deployment initiated')).toBeVisible();
	});

	test('should handle project updates and maintenance', async ({ page }) => {
		// Initialize project
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'maintenance-project');
		await page.selectOption('select[name="template"]', 'base');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Add initial components
		await page.click('text=Manage Components');
		await page.click('text=card >> text=Add');
		await expect(page.locator('text=Card component added successfully')).toBeVisible();

		// Check for updates
		await page.click('text=Check Updates');
		await expect(page.locator('text=Checking for component updates...')).toBeVisible();
		await expect(page.locator('text=All components are up to date')).toBeVisible();

		// Update dependencies
		await page.click('text=Update Dependencies');
		await expect(page.locator('text=Updating dependencies...')).toBeVisible();
		await expect(page.locator('text=Dependencies updated successfully')).toBeVisible();

		// Run security audit
		await page.click('text=Security Audit');
		await expect(page.locator('text=Running security audit...')).toBeVisible();
		await expect(page.locator('text=No security vulnerabilities found')).toBeVisible();

		// Generate project report
		await page.click('text=Generate Report');
		await expect(page.locator('text=Generating project report...')).toBeVisible();
		await expect(page.locator('text=Project report generated')).toBeVisible();

		// Verify report content
		await expect(page.locator('text=Project: maintenance-project')).toBeVisible();
		await expect(page.locator('text=Components: 1')).toBeVisible();
		await expect(page.locator('text=Template: base')).toBeVisible();
	});

	test('should handle error scenarios gracefully', async ({ page }) => {
		await page.goto('/');

		// Test invalid project name
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', '123invalid');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project name must start with a letter')).toBeVisible();

		// Test duplicate project name
		await page.fill('input[name="projectName"]', 'duplicate-project');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Try to create another project with same name
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'duplicate-project');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project name already exists')).toBeVisible();

		// Test component addition without project
		await page.click('text=Manage Components');
		await expect(page.locator('text=Please initialize a project first')).toBeVisible();

		// Test invalid template selection
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'invalid-template-project');
		await page.selectOption('select[name="template"]', 'invalid');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Invalid template selected')).toBeVisible();
	});

	test('should support project export and import', async ({ page }) => {
		// Create and configure project
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'export-project');
		await page.selectOption('select[name="template"]', 'modern');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();

		// Add components
		await page.click('text=Manage Components');
		await page.click('text=hero >> text=Add');
		await expect(page.locator('text=Hero component added successfully')).toBeVisible();

		await page.click('text=Manage Components');
		await page.click('text=footer >> text=Add');
		await expect(page.locator('text=Footer component added successfully')).toBeVisible();

		// Export project
		await page.click('text=Export Project');
		await expect(page.locator('text=Exporting project...')).toBeVisible();
		await expect(page.locator('text=Project exported successfully')).toBeVisible();

		// Verify export file
		await expect(page.locator('text=export-project.json')).toBeVisible();

		// Import project
		await page.click('text=Import Project');
		await page.fill('input[type="file"]', 'export-project.json');
		await page.click('button:text("Import")');
		await expect(page.locator('text=Project imported successfully')).toBeVisible();

		// Verify imported project structure
		await expect(page.locator('text=export-project (imported)')).toBeVisible();
		await expect(page.locator('text=hero')).toBeVisible();
		await expect(page.locator('text=footer')).toBeVisible();
	});
});