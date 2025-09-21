import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { init } from '../../../src/cli/commands/init.js';
import { ConfigurationService } from '../../../src/services/config-service.js';
import { enhancedErrorHandler } from '../../../src/utils/enhanced-error-handler.js';

// Mock file system and modules
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
  readFileSync: vi.fn(),
  copyFileSync: vi.fn(),
  readdirSync: vi.fn()
}));

vi.mock('child_process', () => ({
  execSync: vi.fn(),
  spawn: vi.fn()
}));

vi.mock('inquirer', () => ({
  prompt: vi.fn()
}));

vi.mock('../../../src/utils/enhanced-error-handler.js', () => ({
  enhancedErrorHandler: {
    handleError: vi.fn()
  }
}));

describe('Init Command with Enhanced Options', () => {
  let consoleSpy: any;
  let mockFs: any;
  let mockExecSync: any;
  let mockInquirer: any;

  beforeEach(() => {
    consoleSpy = {
      log: vi.spyOn(console, 'log').mockImplementation(() => {}),
      error: vi.spyOn(console, 'error').mockImplementation(() => {}),
      warn: vi.spyOn(console, 'warn').mockImplementation(() => {}),
      info: vi.spyOn(console, 'info').mockImplementation(() => {})
    };

    // Setup default mocks
    mockFs = {
      existsSync: vi.fn().mockReturnValue(false),
      mkdirSync: vi.fn(),
      writeFileSync: vi.fn(),
      readFileSync: vi.fn().mockReturnValue('{}'),
      copyFileSync: vi.fn(),
      readdirSync: vi.fn().mockReturnValue([])
    };

    mockExecSync = vi.fn();
    mockInquirer = vi.fn();

    // Import mocked modules
    vi.doMock('fs', () => mockFs);
    vi.doMock('child_process', () => ({ execSync: mockExecSync }));
    vi.doMock('inquirer', () => ({ prompt: mockInquirer }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  describe('Dependency Validation Override Options', () => {
    it('should skip dependency validation when skipDependencyCheck is true', async () => {
      const configServiceSpy = vi.spyOn(ConfigurationService.prototype, 'validateConfiguration');

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({
        projectName: 'test-project',
        skipDependencyCheck: true
      });

      // Verify ConfigurationService was created with skipDependencyCheck option
      expect(configServiceSpy).toHaveBeenCalledWith(expect.objectContaining({
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      }));
    });

    it('should allow incompatible dependencies when allowIncompatibleDeps is true', async () => {
      const configServiceSpy = vi.spyOn(ConfigurationService.prototype, 'validateConfiguration');

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({
        projectName: 'test-project',
        allowIncompatibleDeps: true
      });

      expect(configServiceSpy).toHaveBeenCalled();
    });

    it('should warn user when using override options', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({
        projectName: 'test-project',
        skipDependencyCheck: true,
        allowIncompatibleDeps: true
      });

      expect(consoleSpy.warn).toHaveBeenCalledWith(
        expect.stringContaining('dependency validation')
      );
    });

    it('should combine override options correctly', async () => {
      const configServiceSpy = vi.spyOn(ConfigurationService.prototype, 'validateConfiguration');

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0',
          'another-incompatible': '2.0.0'
        }
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({
        projectName: 'test-project',
        skipDependencyCheck: true,
        allowIncompatibleDeps: true
      });

      expect(configServiceSpy).toHaveBeenCalled();
    });
  });

  describe('Enhanced Error Handling', () => {
    it('should use enhanced error handler for configuration errors', async () => {
      const configError = new Error('Configuration validation failed');
      vi.spyOn(ConfigurationService.prototype, 'validateConfiguration').mockImplementation(() => {
        throw configError;
      });

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        configError,
        expect.objectContaining({
          operation: 'project-initialization',
          component: 'init-command',
          severity: 'high',
          userAction: 'Initialize new project',
          recoverySteps: expect.arrayContaining([
            'Check project name and template selection',
            'Verify configuration parameters',
            'Review dependency compatibility'
          ])
        })
      );
    });

    it('should handle file system errors with enhanced error handler', async () => {
      const fsError = new Error('ENOENT: no such file or directory');
      mockFs.mkdirSync.mockImplementation(() => {
        throw fsError;
      });

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        fsError,
        expect.objectContaining({
          operation: 'directory-creation',
          component: 'init-command',
          severity: 'medium',
          userAction: 'Create project directory',
          recoverySteps: expect.arrayContaining([
            'Check directory permissions',
            'Verify path exists and is writable',
            'Choose a different project name'
          ])
        })
      );
    });

    it('should handle dependency installation errors', async () => {
      const depError = new Error('Failed to install dependencies');
      mockExecSync.mockImplementation(() => {
        throw depError;
      });

      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        depError,
        expect.objectContaining({
          operation: 'dependency-installation',
          component: 'init-command',
          severity: 'medium',
          userAction: 'Install project dependencies',
          recoverySteps: expect.arrayContaining([
            'Check network connectivity',
            'Verify package manager availability',
            'Try installing dependencies manually'
          ])
        })
      );
    });

    it('should handle template application errors', async () => {
      const templateError = new Error('Template not found');
      mockFs.readdirSync.mockImplementation(() => {
        throw templateError;
      });

      const mockConfig = {
        projectName: 'test-project',
        template: 'nonexistent-template',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        templateError,
        expect.objectContaining({
          operation: 'template-application',
          component: 'init-command',
          severity: 'high',
          userAction: 'Apply project template',
          recoverySteps: expect.arrayContaining([
            'Verify template name is correct',
            'Check if template is installed',
            'Use a different template or create manually'
          ])
        })
      );
    });
  });

  describe('Environment-Specific Initialization', () => {
    it('should detect and validate Node.js version during initialization', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('Node.js version')
      );
    });

    it('should detect package manager during initialization', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('package manager')
      );
    });

    it('should validate system requirements before initialization', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('system requirements')
      );
    });
  });

  describe('Interactive Mode Enhancements', () => {
    it('should provide enhanced prompts with validation hints', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(mockInquirer).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'projectName',
            type: 'input',
            message: expect.stringContaining('project name'),
            validate: expect.any(Function)
          })
        ])
      );
    });

    it('should show dependency compatibility warnings in interactive mode', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {
          'incompatible-package': '1.0.0'
        }
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(consoleSpy.warn).toHaveBeenCalledWith(
        expect.stringContaining('incompatible')
      );
    });

    it('should allow dependency selection with compatibility info', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light',
        dependencies: {}
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(mockInquirer).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'dependencies',
            type: 'checkbox',
            message: expect.stringContaining('dependencies'),
            choices: expect.arrayContaining([
              expect.objectContaining({
                name: expect.stringContaining('react'),
                checked: false
              })
            ])
          })
        ])
      );
    });
  });

  describe('Force Overwrite Option', () => {
    it('should overwrite existing directory when force option is used', async () => {
      const mockConfig = {
        projectName: 'existing-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(true);

      await init({
        projectName: 'existing-project',
        force: true
      });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('overwriting')
      );
    });

    it('should prompt for confirmation when directory exists without force option', async () => {
      const mockConfig = {
        projectName: 'existing-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValueOnce({ overwrite: true })
                  .mockResolvedValueOnce(mockConfig);
      mockFs.existsSync.mockReturnValue(true);

      await init({ projectName: 'existing-project' });

      expect(mockInquirer).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'overwrite',
            type: 'confirm',
            message: expect.stringContaining('already exists')
          })
        ])
      );
    });
  });

  describe('Template Selection and Application', () => {
    it('should validate template availability before application', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'nonexistent-template',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        expect.any(Error),
        expect.objectContaining({
          operation: 'template-validation',
          component: 'init-command'
        })
      );
    });

    it('should apply template with correct structure', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'light'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);
      mockFs.readdirSync.mockReturnValue(['app.css', 'package.json']);

      await init({ projectName: 'test-project' });

      expect(mockFs.copyFileSync).toHaveBeenCalledTimes(2);
    });

    it('should customize template based on selected theme', async () => {
      const mockConfig = {
        projectName: 'test-project',
        template: 'base',
        theme: 'dark'
      };

      mockInquirer.mockResolvedValue(mockConfig);
      mockFs.existsSync.mockReturnValue(false);

      await init({ projectName: 'test-project' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('dark theme')
      );
    });
  });
});