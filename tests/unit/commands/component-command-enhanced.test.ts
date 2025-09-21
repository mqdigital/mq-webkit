import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { component } from '../../../src/cli/commands/component.js';
import { enhancedErrorHandler } from '../../../src/utils/enhanced-error-handler.js';

// Mock file system and modules
vi.mock('fs', () => ({
  existsSync: vi.fn(),
  mkdirSync: vi.fn(),
  writeFileSync: vi.fn(),
  readFileSync: vi.fn(),
  copyFileSync: vi.fn()
}));

vi.mock('child_process', () => ({
  execSync: vi.fn()
}));

vi.mock('inquirer', () => ({
  prompt: vi.fn()
}));

vi.mock('../../../src/utils/enhanced-error-handler.js', () => ({
  enhancedErrorHandler: {
    handleError: vi.fn()
  }
}));

describe('Component Command with Enhanced Error Handling', () => {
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
      existsSync: vi.fn().mockReturnValue(true),
      mkdirSync: vi.fn(),
      writeFileSync: vi.fn(),
      readFileSync: vi.fn().mockReturnValue('{}'),
      copyFileSync: vi.fn()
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

  describe('Enhanced Error Handling', () => {
    it('should handle invalid component names with enhanced error handler', async () => {
      const invalidNameError = new Error('Invalid component name');
      vi.mocked(mockInquirer).mockRejectedValue(invalidNameError);

      await component({ componentName: 'invalid-name!' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        invalidNameError,
        expect.objectContaining({
          operation: 'component-validation',
          component: 'component-command',
          severity: 'medium',
          userAction: 'Create new component',
          recoverySteps: expect.arrayContaining([
            'Use valid component name (alphanumeric, hyphens, underscores)',
            'Avoid special characters and spaces',
            'Start with a letter'
          ])
        })
      );
    });

    it('should handle file system permission errors', async () => {
      const permissionError = new Error('EACCES: permission denied');
      mockFs.writeFileSync.mockImplementation(() => {
        throw permissionError;
      });

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        permissionError,
        expect.objectContaining({
          operation: 'file-creation',
          component: 'component-command',
          severity: 'high',
          userAction: 'Create component file',
          recoverySteps: expect.arrayContaining([
            'Check file permissions',
            'Verify directory is writable',
            'Run with appropriate permissions'
          ])
        })
      );
    });

    it('should handle template not found errors', async () => {
      const templateError = new Error('Component template not found');
      mockFs.existsSync.mockReturnValue(false);

      const mockAnswers = {
        componentType: 'nonexistent-type',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        templateError,
        expect.objectContaining({
          operation: 'template-resolution',
          component: 'component-command',
          severity: 'high',
          userAction: 'Find component template',
          recoverySteps: expect.arrayContaining([
            'Verify component type exists',
            'Check template installation',
            'Use a different component type'
          ])
        })
      );
    });

    it('should handle configuration reading errors', async () => {
      const configError = new Error('Failed to read webkit.config.js');
      mockFs.readFileSync.mockImplementation(() => {
        throw configError;
      });

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        configError,
        expect.objectContaining({
          operation: 'configuration-loading',
          component: 'component-command',
          severity: 'medium',
          userAction: 'Load project configuration',
          recoverySteps: expect.arrayContaining([
            'Check if webkit.config.js exists',
            'Verify file permissions',
            'Ensure file contains valid configuration'
          ])
        })
      );
    });
  });

  describe('Component Validation', () => {
    it('should validate component name format', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'ValidComponent123' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('ValidComponent123')
      );
    });

    it('should reject invalid component names with special characters', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'Invalid@Component' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        expect.any(Error),
        expect.objectContaining({
          operation: 'component-name-validation',
          component: 'component-command',
          severity: 'medium'
        })
      );
    });

    it('should check for existing components', async () => {
      mockFs.existsSync.mockImplementation((path) => {
        return path.includes('ExistingComponent.svelte');
      });

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'ExistingComponent' });

      expect(enhancedErrorHandler.handleError).toHaveBeenCalledWith(
        expect.any(Error),
        expect.objectContaining({
          operation: 'component-existence-check',
          component: 'component-command',
          severity: 'medium',
          userAction: 'Check component existence',
          recoverySteps: expect.arrayContaining([
            'Choose a different component name',
            'Use --force option to overwrite',
            'Delete existing component manually'
          ])
        })
      );
    });
  });

  describe('Interactive Component Creation', () => {
    it('should provide comprehensive interactive prompts', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({});

      expect(mockInquirer).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'componentName',
            type: 'input',
            message: expect.stringContaining('component name'),
            validate: expect.any(Function)
          }),
          expect.objectContaining({
            name: 'componentType',
            type: 'list',
            message: expect.stringContaining('component type'),
            choices: expect.arrayContaining([
              { name: 'Svelte Component', value: 'svelte' },
              { name: 'React Component', value: 'react' }
            ])
          }),
          expect.objectContaining({
            name: 'hasProps',
            type: 'confirm',
            message: expect.stringContaining('props'),
            default: false
          }),
          expect.objectContaining({
            name: 'hasSlots',
            type: 'confirm',
            message: expect.stringContaining('slots'),
            default: false
          }),
          expect.objectContaining({
            name: 'hasEvents',
            type: 'confirm',
            message: expect.stringContaining('events'),
            default: false
          })
        ])
      );
    });

    it('should generate component based on user selections', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: true,
        hasSlots: true,
        hasEvents: true
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'AdvancedComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('AdvancedComponent.svelte'),
        expect.stringContaining('props'),
        expect.stringContaining('slots'),
        expect.stringContaining('events')
      );
    });

    it('should generate simple component without advanced features', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'SimpleComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('SimpleComponent.svelte'),
        expect.not.stringContaining('props'),
        expect.not.stringContaining('slots'),
        expect.not.stringContaining('events')
      );
    });
  });

  describe('Template System', () => {
    it('should support multiple component types', async () => {
      const mockAnswers = {
        componentType: 'react',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'ReactComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringContaining('ReactComponent.jsx'),
        expect.stringContaining('React')
      );
    });

    it('should apply theme-specific styling', async () => {
      const mockConfig = {
        theme: 'dark'
      };

      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockConfig));

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'ThemedComponent' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('dark theme')
      );
    });

    it('should handle custom template paths', async () => {
      const mockAnswers = {
        componentType: 'custom',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({
        componentName: 'CustomComponent',
        templatePath: './custom-templates'
      });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('custom template')
      );
    });
  });

  describe('File Generation', () => {
    it('should create component file in correct directory', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/src\/components\/TestComponent\.svelte$/),
        expect.any(String)
      );
    });

    it('should create associated test files', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false,
        createTests: true
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/TestComponent\.test\.ts$/),
        expect.any(String)
      );
    });

    it('should create story files for documentation', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false,
        createStories: true
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/TestComponent\.stories\.svelte$/),
        expect.any(String)
      );
    });

    it('should update component index file', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/index\.ts$/),
        expect.stringContaining('TestComponent')
      );
    });
  });

  describe('Post-Creation Actions', () => {
    it('should run format command after creation', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent', format: true });

      expect(mockExecSync).toHaveBeenCalledWith(
        expect.stringMatching(/npm run format|bun run format/),
        expect.any(Object)
      );
    });

    it('should run lint command after creation', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'TestComponent', lint: true });

      expect(mockExecSync).toHaveBeenCalledWith(
        expect.stringMatching(/npm run lint|bun run lint/),
        expect.any(Object)
      );
    });

    it('should display success message with component details', async () => {
      const mockAnswers = {
        componentType: 'svelte',
        hasProps: true,
        hasSlots: true,
        hasEvents: true
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'AdvancedComponent' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('✅ Component created successfully')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('AdvancedComponent')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('props')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('slots')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('events')
      );
    });
  });

  describe('Configuration Integration', () => {
    it('should use project configuration for component paths', async () => {
      const mockConfig = {
        paths: {
          components: './custom-components'
        }
      };

      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockConfig));

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'CustomPathComponent' });

      expect(mockFs.writeFileSync).toHaveBeenCalledWith(
        expect.stringMatching(/custom-components\/CustomPathComponent\.svelte$/),
        expect.any(String)
      );
    });

    it('should respect project theme configuration', async () => {
      const mockConfig = {
        theme: 'dark',
        css: {
          preprocessor: 'scss'
        }
      };

      mockFs.readFileSync.mockReturnValue(JSON.stringify(mockConfig));

      const mockAnswers = {
        componentType: 'svelte',
        hasProps: false,
        hasSlots: false,
        hasEvents: false
      };

      mockInquirer.mockResolvedValue(mockAnswers);

      await component({ componentName: 'StyledComponent' });

      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('dark theme')
      );
      expect(consoleSpy.log).toHaveBeenCalledWith(
        expect.stringContaining('SCSS')
      );
    });
  });
});