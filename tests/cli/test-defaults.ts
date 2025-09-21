import { describe, it, expect, beforeEach } from 'vitest';
import { AssumedDefaults } from '../../src/cli/enhanced/defaults.js';

describe('Assumed Defaults Application', () => {
  let defaults: AssumedDefaults;

  beforeEach(() => {
    defaults = new AssumedDefaults();
  });

  it('should provide default template as base', () => {
    expect(defaults.template).toBe('base');
  });

  it('should provide default theme as light', () => {
    expect(defaults.theme).toBe('light');
  });

  it('should provide default port as 5173', () => {
    expect(defaults.port).toBe(5173);
  });

  it('should provide default package manager as bun', () => {
    expect(defaults.packageManager).toBe('bun');
  });

  it('should provide default components array', () => {
    expect(defaults.components).toEqual(['navigation', 'footer']);
  });

  it('should provide empty default modules array', () => {
    expect(defaults.modules).toEqual([]);
  });

  it('should provide default Daisy UI configuration', () => {
    const daisyConfig = defaults.daisyUI;
    expect(daisyConfig.enabled).toBe(true);
    expect(daisyConfig.theme).toBe('light');
    expect(daisyConfig.themes).toContain('light');
    expect(daisyConfig.themes).toContain('dark');
  });

  it('should allow applying defaults to partial configuration', () => {
    const partialConfig = {
      projectName: 'test-project',
      template: 'modern'
    };

    const fullConfig = defaults.applyTo(partialConfig);

    expect(fullConfig.projectName).toBe('test-project');
    expect(fullConfig.template).toBe('modern');
    expect(fullConfig.theme).toBe('light'); // Applied from defaults
    expect(fullConfig.port).toBe(5173); // Applied from defaults
    expect(fullConfig.packageManager).toBe('bun'); // Applied from defaults
  });

  it('should not override explicitly provided values with defaults', () => {
    const config = {
      projectName: 'custom-project',
      theme: 'dark',
      port: 3000,
      components: ['hero', 'contact-form']
    };

    const result = defaults.applyTo(config);

    expect(result.theme).toBe('dark'); // Not overridden
    expect(result.port).toBe(3000); // Not overridden
    expect(result.components).toEqual(['hero', 'contact-form']); // Not overridden
    expect(result.template).toBe('base'); // Applied from defaults
    expect(result.packageManager).toBe('bun'); // Applied from defaults
  });

  it('should provide default build configuration', () => {
    const buildConfig = defaults.build;
    expect(buildConfig.outDir).toBe('dist');
    expect(buildConfig.assetsDir).toBe('assets');
    expect(buildConfig.minify).toBe(true);
  });

  it('should provide default path configuration', () => {
    const pathsConfig = defaults.paths;
    expect(pathsConfig.src).toBe('src');
    expect(pathsConfig.routes).toBe('src/routes');
    expect(pathsConfig.components).toBe('src/lib/components');
  });

  it('should merge default dependencies with custom ones', () => {
    const customDeps = {
      dependencies: ['custom-package'],
      devDependencies: ['custom-dev-package']
    };

    const merged = defaults.mergeDependencies(customDeps);

    expect(merged.dependencies).toContain('custom-package');
    expect(merged.dependencies).toContain('svelte'); // Default
    expect(merged.devDependencies).toContain('custom-dev-package');
    expect(merged.devDependencies).toContain('@sveltejs/kit'); // Default
  });

  it('should validate default configuration', () => {
    const validation = defaults.validate();
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it('should provide default CLI parameters configuration', () => {
    const cliParams = defaults.getCLIParameters();

    const templateParam = cliParams.find(p => p.name === 'template');
    expect(templateParam.defaultValue).toBe('base');

    const themeParam = cliParams.find(p => p.name === 'theme');
    expect(themeParam.defaultValue).toBe('light');

    const portParam = cliParams.find(p => p.name === 'port');
    expect(portParam.defaultValue).toBe(5173);
  });

  it('should support environment-specific defaults', () => {
    const productionDefaults = defaults.getEnvironmentDefaults('production');
    expect(productionDefaults.minify).toBe(true);
    expect(productionDefaults.sourceMaps).toBe(false);

    const developmentDefaults = defaults.getEnvironmentDefaults('development');
    expect(developmentDefaults.minify).toBe(false);
    expect(developmentDefaults.sourceMaps).toBe(true);
  });

  it('should provide default component configurations', () => {
    const componentConfigs = defaults.getComponentConfigs();

    expect(componentConfigs.navigation).toBeDefined();
    expect(componentConfigs.footer).toBeDefined();
    expect(componentConfigs.hero).toBeDefined();

    const navConfig = componentConfigs.navigation;
    expect(navConfig.enabled).toBe(true);
    expect(navConfig.theme).toBe('light');
  });

  it('should allow overriding defaults programmatically', () => {
    defaults.override({
      theme: 'corporate',
      port: 8080,
      components: ['header', 'main']
    });

    expect(defaults.theme).toBe('corporate');
    expect(defaults.port).toBe(8080);
    expect(defaults.components).toEqual(['header', 'main']);
  });

  it('should reset to original defaults', () => {
    defaults.override({
      theme: 'custom',
      port: 9000
    });

    defaults.reset();

    expect(defaults.theme).toBe('light');
    expect(defaults.port).toBe(5173);
  });
});