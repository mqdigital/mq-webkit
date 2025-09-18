import { expect, test } from '@playwright/test';

test.describe('webkit component command', () => {
	test.beforeEach(async ({ page }) => {
		// Initialize a test project
		await page.goto('/');
		await page.click('text=Initialize New Project');
		await page.fill('input[name="projectName"]', 'component-test-project');
		await page.selectOption('select[name="template"]', 'base');
		await page.click('button:text("Initialize")');
		await expect(page.locator('text=Project initialized successfully')).toBeVisible();
	});

	test('should display list of available components', async ({ page }) => {
		// Navigate to component management
		await page.click('text=Manage Components');

		// Verify component list is displayed
		await expect(page.locator('text=Available Components')).toBeVisible();
		await expect(page.locator('text=navigation')).toBeVisible();
		await expect(page.locator('text=hero')).toBeVisible();
		await expect(page.locator('text=card')).toBeVisible();
		await expect(page.locator('text=form')).toBeVisible();
		await expect(page.locator('text=footer')).toBeVisible();
	});

	test('should add navigation component to project', async ({ page }) => {
		await page.click('text=Manage Components');

		// Click add button for navigation component
		await page.click('text=navigation >> text=Add');

		// Verify component was added successfully
		await expect(page.locator('text=Navigation component added successfully')).toBeVisible();

		// Verify component file exists in project structure
		await expect(page.locator('text=src/lib/components/Navigation.svelte')).toBeVisible();
	});

	test('should add hero component with custom variant', async ({ page }) => {
		await page.click('text=Manage Components');

		// Click add button for hero component
		await page.click('text=hero >> text=Add');

		// Select custom variant
		await page.selectOption('select[name="variant"]', 'gradient');
		await page.click('button:text("Add Component")');

		// Verify component was added with custom variant
		await expect(page.locator('text=Hero component added successfully')).toBeVisible();
		await expect(page.locator('text=gradient')).toBeVisible();
	});

	test('should show component information and dependencies', async ({ page }) => {
		await page.click('text=Manage Components');

		// Click info button for card component
		await page.click('text=card >> text=Info');

		// Verify component information is displayed
		await expect(page.locator('text=Card Component')).toBeVisible();
		await expect(page.locator('text=A versatile card component')).toBeVisible();

		// Verify dependencies are listed
		await expect(page.locator('text=tailwindcss')).toBeVisible();
		await expect(page.locator('text=daisyui')).toBeVisible();

		// Verify usage example is shown
		await expect(page.locator('text=import Card from \'$lib/components/Card.svelte\'')).toBeVisible();
	});

	test('should list installed components', async ({ page }) => {
		// Add a component first
		await page.click('text=Manage Components');
		await page.click('text=navigation >> text=Add');
		await expect(page.locator('text=Navigation component added successfully')).toBeVisible();

		// Navigate to installed components
		await page.click('text=Installed Components');

		// Verify installed component is listed
		await expect(page.locator('text=navigation')).toBeVisible();
		await expect(page.locator('text=src/lib/components/Navigation.svelte')).toBeVisible();
	});

	test('should update component with new variant', async ({ page }) => {
		// Add a component first
		await page.click('text=Manage Components');
		await page.click('text=card >> text=Add');
		await expect(page.locator('text=Card component added successfully')).toBeVisible();

		// Navigate to installed components
		await page.click('text=Installed Components');

		// Click update button for card component
		await page.click('text=card >> text=Update');

		// Select new variant
		await page.selectOption('select[name="variant"]', 'compact');
		await page.click('button:text("Update Component")');

		// Verify component was updated
		await expect(page.locator('text=Card component updated successfully')).toBeVisible();
	});

	test('should remove component from project', async ({ page }) => {
		// Add a component first
		await page.click('text=Manage Components');
		await page.click('text=footer >> text=Add');
		await expect(page.locator('text=Footer component added successfully')).toBeVisible();

		// Navigate to installed components
		await page.click('text=Installed Components');

		// Click remove button for footer component
		await page.click('text=footer >> text=Remove');

		// Confirm removal
		await page.click('button:text("Confirm Removal")');

		// Verify component was removed
		await expect(page.locator('text=Footer component removed successfully')).toBeVisible();
		await expect(page.locator('text=footer')).not.toBeVisible();
	});

	test('should handle component dependencies', async ({ page }) => {
		await page.click('text=Manage Components');

		// Try to add a component with dependencies
		await page.click('text=blog >> text=Add');

		// Verify dependency check is performed
		await expect(page.locator('text=Checking dependencies')).toBeVisible();
		await expect(page.locator('text=All dependencies satisfied')).toBeVisible();

		// Verify component is added
		await expect(page.locator('text=Blog component added successfully')).toBeVisible();
	});

	test('should show component preview', async ({ page }) => {
		await page.click('text=Manage Components');

		// Click preview button for hero component
		await page.click('text=hero >> text=Preview');

		// Verify component preview is displayed
		await expect(page.locator('text=Hero Component Preview')).toBeVisible();
		await expect(page.locator('text=Welcome to')).toBeVisible();
		await expect(page.locator('text=Get Started')).toBeVisible();

		// Verify preview is interactive
		await page.click('button:text("Get Started")');
		await expect(page.locator('text=Button clicked!')).toBeVisible();
	});
});