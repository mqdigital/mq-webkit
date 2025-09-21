import { describe, it, expect, beforeEach, vi } from 'vitest';
import { init } from '../../src/cli/commands/init.js';
import { TemplateService } from '../../src/services/template-service.js';
import { LoggingService } from '../../src/services/logging.service.js';

// Mock dependencies
vi.mock('../../src/services/template-service.js');
vi.mock('../../src/services/logging.service.js');
vi.mock('inquirer');
vi.mock('fs');

describe('CLI Init Command - Non-Interactive Parameters', () => {
  let mockTemplateService: any;
  let mockLoggingService: any;
  let mockInquirer: any;

  beforeEach(() => {
    vi.clearAllMocks();

    mockTemplateService = {
      getTemplates: vi.fn(),
      initializeProject: vi.fn()
    };

    mockLoggingService = {
      logCommand: vi.fn(),
      info: vi.fn(),
      debug: vi.fn(),
      error: vi.fn()
    };

    mockInquirer = {
      prompt: vi.fn()
    };

    vi.mocked(TemplateService).mockImplementation(() => mockTemplateService);
    vi.mocked(LoggingService).mockImplementation(() => mockLoggingService);
  });

  it('should create project with non-interactive parameters when all provided', async () => {
    // Arrange
    const projectName = 'test-project';
    const options = {
      template: 'base',
      dir: '/tmp',
      skipInstall: true,
      skipGit: true,
      theme: 'light',
      components: 'navigation,footer',
      force: false
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: '/tmp/test-project'
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'base',
      expect.objectContaining({
        targetDir: '/tmp',
        skipInstall: true,
        skipGit: true,
        force: false
      })
    );
  });

  it('should apply assumed defaults when minimal parameters provided', async () => {
    // Arrange
    const projectName = 'minimal-project';
    const options = {}; // No options provided

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: './minimal-project'
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'base', // Default template
      expect.objectContaining({
        targetDir: '.', // Default directory
        skipInstall: false, // Default install behavior
        skipGit: false // Default git behavior
      })
    );
  });

  it('should handle theme parameter for Daisy UI configuration', async () => {
    // Arrange
    const projectName = 'themed-project';
    const options = {
      theme: 'dark',
      template: 'modern'
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Modern WebKit Project', description: 'Modern template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: './themed-project'
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'modern',
      expect.objectContaining({
        theme: 'dark'
      })
    );
  });

  it('should support component list parameter', async () => {
    // Arrange
    const projectName = 'component-project';
    const options = {
      components: 'navigation,hero,footer,contact-form'
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: './component-project'
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'base',
      expect.objectContaining({
        components: ['navigation', 'hero', 'footer', 'contact-form']
      })
    );
  });

  it('should force overwrite when force flag is provided', async () => {
    // Arrange
    const projectName = 'existing-project';
    const options = {
      force: true
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: './existing-project'
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'base',
      expect.objectContaining({
        force: true
      })
    );
    expect(mockInquirer.prompt).not.toHaveBeenCalled(); // No interactive prompts
  });

  it('should handle Daisy UI configuration validation failure', async () => {
    // Arrange
    const projectName = 'invalid-project';
    const options = {
      theme: 'invalid-theme'
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockRejectedValue(
      new Error('Invalid Daisy UI theme: invalid-theme')
    );

    // Act & Assert
    await expect(init(projectName, options)).rejects.toThrow('Invalid Daisy UI theme');
  });

  it('should create project with minimal viable configuration', async () => {
    // Arrange
    const projectName = 'minimal-viable';
    const options = {
      template: 'base',
      theme: 'light'
    };

    mockTemplateService.getTemplates.mockResolvedValue([
      { name: 'Base WebKit Project', description: 'Base template' }
    ]);
    mockTemplateService.initializeProject.mockResolvedValue({
      success: true,
      path: './minimal-viable',
      daisyUI: {
        configured: true,
        theme: 'light',
        components: ['navigation', 'footer']
      }
    });

    // Act
    await init(projectName, options);

    // Assert
    expect(mockTemplateService.initializeProject).toHaveBeenCalledWith(
      projectName,
      'base',
      expect.objectContaining({
        theme: 'light'
      })
    );
  });
});