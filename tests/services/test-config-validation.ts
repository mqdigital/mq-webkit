import { describe, it, expect, beforeEach } from 'vitest';
import { ConfigurationService } from '../../src/services/config-service.js';
import { ProjectConfiguration } from '../../src/cli/enhanced/project-config.js';
import { ValidationError } from '../../src/utils/config-validator.js';

describe('Project Configuration Validation', () => {
  let configService: ConfigurationService;

  beforeEach(() => {
    configService = new ConfigurationService();
  });

  it('should validate complete project configuration', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'valid-project',
      template: 'base',
      theme: 'light'
    });

    // Act
    const validation = configService.validateConfiguration(config);

    // Assert
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it('should reject configuration with invalid project name', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'invalid project name!', // Contains spaces and special chars
      template: 'base',
      theme: 'light'
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should reject configuration with missing required fields', () => {
    // Arrange
    const config = new ProjectConfiguration({
      // Missing projectName
      template: 'base',
      theme: 'light'
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate template availability', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'template-test',
      template: 'nonexistent-template',
      theme: 'light'
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate Daisy UI theme compatibility', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'theme-test',
      template: 'base',
      theme: 'invalid-theme-name'
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate component compatibility with template', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'component-test',
      template: 'base',
      theme: 'light',
      components: ['nonexistent-component']
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate port number range', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'port-test',
      template: 'base',
      theme: 'light',
      port: 99999 // Invalid port number
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate path configuration', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'path-test',
      template: 'base',
      theme: 'light',
      paths: {
        src: '', // Empty path
        routes: 'src/routes',
        components: 'src/lib/components'
      }
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate dependency compatibility', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'dependency-test',
      template: 'base',
      theme: 'light',
      dependencies: {
        dependencies: ['incompatible-package@1.0.0'],
        devDependencies: []
      }
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate build configuration', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'build-test',
      template: 'base',
      theme: 'light',
      build: {
        outDir: '', // Empty output directory
        assetsDir: 'assets'
      }
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate environment-specific configuration', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'env-test',
      template: 'base',
      theme: 'light',
      environments: {
        production: {
          minify: false, // Should be true for production
          sourceMaps: true // Should be false for production
        }
      }
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate module compatibility', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'module-test',
      template: 'base',
      theme: 'light',
      modules: ['incompatible-module']
    });

    // Act & Assert
    expect(() => configService.validateConfiguration(config)).toThrow(ValidationError);
  });

  it('should validate configuration schema completeness', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'schema-test',
      template: 'base',
      theme: 'light'
    });

    // Act
    const schemaValidation = configService.validateSchema(config);

    // Assert
    expect(schemaValidation.valid).toBe(true);
    expect(schemaValidation.missingFields).toEqual([]);
  });

  it('should detect missing required schema fields', () => {
    // Arrange
    const config = new ProjectConfiguration({
      // Missing required fields
    });

    // Act
    const schemaValidation = configService.validateSchema(config);

    // Assert
    expect(schemaValidation.valid).toBe(false);
    expect(schemaValidation.missingFields).toContain('projectName');
    expect(schemaValidation.missingFields).toContain('template');
  });

  it('should validate configuration against template requirements', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'template-req-test',
      template: 'cms',
      theme: 'light',
      // Missing CMS-specific requirements
    });

    // Act & Assert
    expect(() => configService.validateTemplateRequirements(config)).toThrow(ValidationError);
  });

  it('should validate file path accessibility', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'path-access-test',
      template: 'base',
      theme: 'light',
      paths: {
        src: '/root/inaccessible-path', // Inaccessible path
        routes: 'src/routes',
        components: 'src/lib/components'
      }
    });

    // Act & Assert
    expect(() => configService.validateFilePaths(config)).toThrow(ValidationError);
  });

  it('should validate configuration consistency', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'consistency-test',
      template: 'base',
      theme: 'light',
      components: ['navigation'],
      // Contradictory configuration
      disableComponents: true
    });

    // Act & Assert
    expect(() => configService.validateConfigurationConsistency(config)).toThrow(ValidationError);
  });

  it('should provide detailed error messages for validation failures', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'error-detail-test',
      template: 'base',
      theme: 'light',
      port: -1 // Invalid port
    });

    // Act & Assert
    try {
      configService.validateConfiguration(config);
      fail('Should have thrown ValidationError');
    } catch (error) {
      expect(error.message).toContain('port');
      expect(error.message).toContain('-1');
      expect(error.suggestions).toBeDefined();
      expect(error.suggestions.length).toBeGreaterThan(0);
    }
  });

  it('should validate configuration migration compatibility', () => {
    // Arrange
    const oldConfig = {
      projectName: 'migration-test',
      template: 'base',
      // Old format fields
      oldField: 'value'
    };

    // Act
    const migrationValidation = configService.validateMigrationCompatibility(oldConfig);

    // Assert
    expect(migrationValidation.compatible).toBe(true);
    expect(migrationValidation.migrationNeeded).toBe(true);
    expect(migrationValidation.deprecatedFields).toContain('oldField');
  });

  it('should validate configuration performance implications', () => {
    // Arrange
    const config = new ProjectConfiguration({
      projectName: 'performance-test',
      template: 'base',
      theme: 'light',
      // Performance-heavy configuration
      components: Array(100).fill('heavy-component'), // Too many components
      enableAllFeatures: true
    });

    // Act
    const performanceValidation = configService.validatePerformance(config);

    // Assert
    expect(performanceValidation.warnings.length).toBeGreaterThan(0);
    expect(performanceValidation.impact).toBe('high');
  });
});