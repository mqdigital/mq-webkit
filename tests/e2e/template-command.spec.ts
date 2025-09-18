import { expect, test } from '@playwright/test';

test.describe('webkit template command', () => {
	test('should display list of available templates', async ({ page }) => {
		await page.goto('/');

		// Navigate to template management
		await page.click('text=Manage Templates');

		// Verify template list is displayed
		await expect(page.locator('text=Available Templates')).toBeVisible();
		await expect(page.locator('text=Base WebKit Project')).toBeVisible();
		await expect(page.locator('text=Modern WebKit Project')).toBeVisible();
		await expect(page.locator('text=CMS WebKit Project')).toBeVisible();
	});

	test('should show detailed template information', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Manage Templates');

		// Click on modern template details
		await page.click('text=Modern WebKit Project');

		// Verify template details are shown
		await expect(page.locator('text=Modern WebKit Project')).toBeVisible();
		await expect(page.locator('text=A modern, feature-rich WebKit project')).toBeVisible();
		await expect(page.locator('text=SvelteKit')).toBeVisible();
		await expect(page.locator('text=Daisy UI')).toBeVisible();

		// Verify features list
		await expect(page.locator('text=SSR')).toBeVisible();
		await expect(page.locator('text=Tailwind CSS')).toBeVisible();
		await expect(page.locator('text=Modern Layouts')).toBeVisible();
	});

	test('should display template dependencies', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Manage Templates');
		await page.click('text=Modern WebKit Project');

		// Navigate to dependencies tab
		await page.click('text=Dependencies');

		// Verify production dependencies
		await expect(page.locator('text=@sveltejs/kit')).toBeVisible();
		await expect(page.locator('text=svelte')).toBeVisible();
		await expect(page.locator('text=tailwindcss')).toBeVisible();

		// Verify development dependencies
		await expect(page.locator('text=vite')).toBeVisible();
		await expect(page.locator('text=typescript')).toBeVisible();
		await expect(page.locator('text=playwright')).toBeVisible();
	});

	test('should show template features comparison', async ({ page }) => {
		await page.goto('/');

		await page.click('text=Manage Templates');

		// Click compare templates button
		await page.click('text=Compare Templates');

		// Verify comparison table is displayed
		await expect(page.locator('text=Template Comparison')).toBeVisible();

		// Verify all templates are in comparison
		await expect(page.locator('text=Base WebKit Project')).toBeVisible();
		await expect(page.locator('text=Modern WebKit Project')).toBeVisible();
		await expect(page.locator('text=CMS WebKit Project')).toBeVisible();

		// Verify feature comparison
		await expect(page.locator('text=SSR')).toBeVisible();
		await expect(page.locator('text=CMS')).toBeVisible();
		await expect(page.locator('text=Modern Layouts')).toBeVisible();
	});
});