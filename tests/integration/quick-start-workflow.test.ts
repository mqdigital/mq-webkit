import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execSync } from 'child_process';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, rmdirSync } from 'fs';
import { join } from 'path';

describe('Quick Start Integration Tests', () => {
  const testDir = join(process.cwd(), 'test-temp-quickstart');
  const webkitCli = join(process.cwd(), 'src/cli/index.ts');

  beforeEach(() => {
    // Clean up any existing test directory
    if (existsSync(testDir)) {
      execSync(`rm -rf ${testDir}`);
    }

    // Create test directory
    mkdirSync(testDir, { recursive: true });

    // Change to test directory
    process.chdir(testDir);
  });

  afterEach(() => {
    // Clean up test directory
    process.chdir(process.cwd());
    if (existsSync(testDir)) {
      execSync(`rm -rf ${testDir}`);
    }
  });

  describe('Complete Quick Start Workflow', () => {
    it('should successfully complete full Quick Start workflow', () => {
      // Step 1: Initialize new project
      execSync(`npx tsx ${webkitCli} init test-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      // Verify project was created
      expect(existsSync(join(testDir, 'test-project'))).toBe(true);
      expect(existsSync(join(testDir, 'test-project', 'package.json'))).toBe(true);
      expect(existsSync(join(testDir, 'test-project', 'webkit.config.js'))).toBe(true);

      // Step 2: Navigate to project directory
      const projectDir = join(testDir, 'test-project');
      process.chdir(projectDir);

      // Step 3: Install dependencies
      execSync('npm install', { stdio: 'inherit', cwd: projectDir });

      // Step 4: Run health check
      const healthOutput = execSync(`npx tsx ${webkitCli} health --detailed`, {
        encoding: 'utf8',
        cwd: projectDir
      });

      expect(healthOutput).toContain('Overall Health');
      expect(healthOutput).toContain('healthy');

      // Step 5: Add a component
      execSync(`npx tsx ${webkitCli} component Button --type svelte --force`, {
        stdio: 'inherit',
        cwd: projectDir
      });

      // Verify component was created
      expect(existsSync(join(projectDir, 'src', 'components', 'Button.svelte'))).toBe(true);

      // Step 6: Run build
      execSync('npm run build', { stdio: 'inherit', cwd: projectDir });

      // Verify build output
      expect(existsSync(join(projectDir, 'dist'))).toBe(true);

      // Step 7: Run development server (test that it starts)
      try {
        const devServer = execSync('npm run dev & echo $!', {
          encoding: 'utf8',
          cwd: projectDir,
          timeout: 5000
        });
        expect(devServer).toBeTruthy();
      } catch (error) {
        // Development server might not start in test environment, but the command should not fail catastrophically
        expect(error.message).not.toContain('command not found');
      }
    });

    it('should handle dependency validation overrides in Quick Start', () => {
      // Step 1: Initialize project with incompatible dependencies
      execSync(`npx tsx ${webkitCli} init test-project-override --template base --theme light --force --allow-incompatible-deps`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'test-project-override');
      process.chdir(projectDir);

      // Verify project was created despite incompatible dependencies
      expect(existsSync(join(projectDir, 'package.json'))).toBe(true);

      // Read and verify package.json
      const packageJson = JSON.parse(readFileSync(join(projectDir, 'package.json'), 'utf8'));
      expect(packageJson.name).toBe('test-project-override');
    });

    it('should skip dependency validation when requested', () => {
      // Step 1: Initialize project skipping dependency validation
      execSync(`npx tsx ${webkitCli} init test-project-skip --template base --theme light --force --skip-dependency-check`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'test-project-skip');
      process.chdir(projectDir);

      // Verify project was created
      expect(existsSync(join(projectDir, 'package.json'))).toBe(true);
    });
  });

  describe('Template-Specific Workflows', () => {
    it('should complete Quick Start with base template', () => {
      execSync(`npx tsx ${webkitCli} init base-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'base-project');
      process.chdir(projectDir);

      // Verify base template structure
      expect(existsSync(join(projectDir, 'src', 'app.css'))).toBe(true);
      expect(existsSync(join(projectDir, 'src', 'routes'))).toBe(true);
      expect(existsSync(join(projectDir, 'svelte.config.js'))).toBe(true);
    });

    it('should complete Quick Start with different themes', () => {
      const themes = ['light', 'dark', 'corporate'];

      themes.forEach(theme => {
        const projectName = `${theme}-project`;
        execSync(`npx tsx ${webkitCli} init ${projectName} --template base --theme ${theme} --force`, {
          stdio: 'inherit',
          cwd: testDir
        });

        const projectDir = join(testDir, projectName);
        expect(existsSync(join(projectDir, 'webkit.config.js'))).toBe(true);

        // Verify theme configuration
        const config = readFileSync(join(projectDir, 'webkit.config.js'), 'utf8');
        expect(config).toContain(theme);
      });
    });
  });

  describe('Error Recovery in Quick Start', () => {
    it('should handle and recover from initialization errors', () => {
      try {
        // Try to initialize with invalid project name
        execSync(`npx tsx ${webkitCli} init "invalid project!" --template base --theme light --force`, {
          stdio: 'inherit',
          cwd: testDir
        });
      } catch (error) {
        // Verify the error was handled gracefully
        expect(error.message).toContain('Invalid project name');
      }

      // Verify no project was created with invalid name
      expect(existsSync(join(testDir, 'invalid project!'))).toBe(false);
    });

    it('should handle missing template errors gracefully', () => {
      try {
        execSync(`npx tsx ${webkitCli} init missing-template-project --template nonexistent --theme light --force`, {
          stdio: 'inherit',
          cwd: testDir
        });
      } catch (error) {
        expect(error.message).toContain('template');
      }

      // Verify no project was created
      expect(existsSync(join(testDir, 'missing-template-project'))).toBe(false);
    });
  });

  describe('Environment-Specific Quick Start', () => {
    it('should detect and validate environment during Quick Start', () => {
      execSync(`npx tsx ${webkitCli} init env-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'env-project');
      process.chdir(projectDir);

      // Run health check with environment focus
      const healthOutput = execSync(`npx tsx ${webkitCli} health --environment --detailed`, {
        encoding: 'utf8',
        cwd: projectDir
      });

      expect(healthOutput).toContain('Environment');
      expect(healthOutput).toContain('Node.js');
      expect(healthOutput).toContain('package manager');
    });

    it('should handle environment compatibility issues', () => {
      execSync(`npx tsx ${webkitCli} init env-compat-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'env-compat-project');
      process.chdir(projectDir);

      // Create a configuration with environment requirements
      const config = {
        environments: {
          development: {
            requiredNodeVersion: 99 // Very high version to trigger compatibility warning
          }
        }
      };

      writeFileSync(join(projectDir, 'webkit.config.js'), `export default ${JSON.stringify(config, null, 2)};`);

      // Run health check to see environment compatibility validation
      const healthOutput = execSync(`npx tsx ${webkitCli} health --environment`, {
        encoding: 'utf8',
        cwd: projectDir
      });

      expect(healthOutput).toContain('Environment');
    });
  });

  describe('Component Integration in Quick Start', () => {
    it('should add multiple components in Quick Start workflow', () => {
      execSync(`npx tsx ${webkitCli} init component-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'component-project');
      process.chdir(projectDir);

      // Add multiple components
      const components = ['Header', 'Footer', 'Sidebar', 'Button'];

      components.forEach(componentName => {
        execSync(`npx tsx ${webkitCli} component ${componentName} --type svelte --force`, {
          stdio: 'inherit',
          cwd: projectDir
        });

        expect(existsSync(join(projectDir, 'src', 'components', `${componentName}.svelte`))).toBe(true);
      });

      // Verify all components exist
      components.forEach(componentName => {
        const componentPath = join(projectDir, 'src', 'components', `${componentName}.svelte`);
        expect(existsSync(componentPath)).toBe(true);

        // Verify component content
        const content = readFileSync(componentPath, 'utf8');
        expect(content).toContain('<script>');
        expect(content).toContain('</script>');
        expect(content).toContain('<style>');
      });
    });

    it('should handle component creation errors gracefully', () => {
      execSync(`npx tsx ${webkitCli} init component-error-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'component-error-project');
      process.chdir(projectDir);

      try {
        // Try to create component with invalid name
        execSync(`npx tsx ${webkitCli} component "Invalid@Component" --type svelte --force`, {
          stdio: 'inherit',
          cwd: projectDir
        });
      } catch (error) {
        expect(error.message).toContain('component name');
      }

      // Verify no invalid component was created
      expect(existsSync(join(projectDir, 'src', 'components', 'Invalid@Component.svelte'))).toBe(false);
    });
  });

  describe('Build and Deployment Integration', () => {
    it('should complete full build process in Quick Start', () => {
      execSync(`npx tsx ${webkitCli} init build-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'build-project');
      process.chdir(projectDir);

      // Install dependencies
      execSync('npm install', { stdio: 'inherit', cwd: projectDir });

      // Add components
      execSync(`npx tsx ${webkitCli} component MainLayout --type svelte --force`, {
        stdio: 'inherit',
        cwd: projectDir
      });

      // Run build
      execSync('npm run build', { stdio: 'inherit', cwd: projectDir });

      // Verify build artifacts
      expect(existsSync(join(projectDir, 'dist'))).toBe(true);

      // Check if build output contains expected files
      const distFiles = existsSync(join(projectDir, 'dist', 'index.html')) ||
                       existsSync(join(projectDir, 'dist', 'client', 'index.html')) ||
                       existsSync(join(projectDir, 'dist', 'build', 'index.html'));

      expect(distFiles).toBe(true);
    });

    it('should handle build errors gracefully', () => {
      execSync(`npx tsx ${webkitCli} init build-error-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'build-error-project');
      process.chdir(projectDir);

      // Corrupt package.json to simulate build error
      const packageJson = JSON.parse(readFileSync(join(projectDir, 'package.json'), 'utf8'));
      packageJson.scripts.build = 'nonexistent-command';
      writeFileSync(join(projectDir, 'package.json'), JSON.stringify(packageJson, null, 2));

      try {
        execSync('npm run build', { stdio: 'inherit', cwd: projectDir });
      } catch (error) {
        expect(error.message).toContain('command not found');
      }
    });
  });

  describe('Quick Start Performance and Optimization', () => {
    it('should complete Quick Start within reasonable time', () => {
      const startTime = Date.now();

      execSync(`npx tsx ${webkitCli} init perf-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'perf-project');
      process.chdir(projectDir);

      // Quick installation and build
      execSync('npm install --no-optional', { stdio: 'inherit', cwd: projectDir });

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Quick Start should complete within 30 seconds
      expect(totalTime).toBeLessThan(30000);
    });

    it('should handle large project structures efficiently', () => {
      execSync(`npx tsx ${webkitCli} init large-project --template base --theme light --force`, {
        stdio: 'inherit',
        cwd: testDir
      });

      const projectDir = join(testDir, 'large-project');
      process.chdir(projectDir);

      // Add many components
      for (let i = 0; i < 10; i++) {
        execSync(`npx tsx ${webkitCli} component Component${i} --type svelte --force`, {
          stdio: 'inherit',
          cwd: projectDir
        });
      }

      // Build should still work
      execSync('npm run build', { stdio: 'inherit', cwd: projectDir });

      expect(existsSync(join(projectDir, 'dist'))).toBe(true);
    });
  });
});