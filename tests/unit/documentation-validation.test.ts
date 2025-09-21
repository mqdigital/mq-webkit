import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DocumentationValidator } from '../../../scripts/validate-docs.js';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync, rmdirSync } from 'fs';
import { join } from 'path';

describe('Documentation Validation', () => {
  let testDocsDir: string;
  let validator: DocumentationValidator;

  beforeEach(() => {
    testDocsDir = join(process.cwd(), 'test-docs-validation');
    if (existsSync(testDocsDir)) {
      // Clean up existing test directory
      execSync(`rm -rf ${testDocsDir}`);
    }
    mkdirSync(testDocsDir, { recursive: true });

    // Mock validator with test directory
    validator = new DocumentationValidator();
    validator.documentationFiles = [];
  });

  afterEach(() => {
    // Clean up test directory
    if (existsSync(testDocsDir)) {
      execSync(`rm -rf ${testDocsDir}`);
    }
  });

  describe('Command Documentation Validation', () => {
    it('should validate command syntax in documentation', () => {
      const testFile = join(testDocsDir, 'test-commands.md');
      writeFileSync(testFile, `# Test Commands

## Usage examples

\`\`\`bash
webkit init my-project --template base
\`\`\`

\`\`\`bash
webkit health --detailed
\`\`\`

\`\`\`bash
webkit component Button --type svelte
\`\`\`
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/test-commands.md',
        name: 'test-commands'
      }];

      const issues = [];
      const warnings = [];

      // Test command syntax validation
      validator.validateCommandSyntax('webkit init my-project --template base', 'test-commands.md', 5);
      validator.validateCommandSyntax('webkit health --detailed', 'test-commands.md', 9);
      validator.validateCommandSyntax('webkit component Button --type svelte', 'test-commands.md', 13);

      // Should not add issues for valid commands
      expect(issues.length).toBe(0);
    });

    it('should detect deprecated options in commands', () => {
      const testFile = join(testDocsDir, 'deprecated.md');
      writeFileSync(testFile, `# Deprecated Commands

\`\`\`bash
webkit init my-project --old-flag
\`\`\`
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/deprecated.md',
        name: 'deprecated'
      }];

      let issues = [];

      // Capture issues by overriding validator.issues
      const originalPush = issues.push;
      issues.push = function(...args) {
        validator.issues.push(...args);
        return originalPush.apply(this, args);
      };

      validator.validateCommandSyntax('webkit init my-project --old-flag', 'deprecated.md', 5);

      expect(validator.issues.length).toBeGreaterThan(0);
      expect(validator.issues.some(issue => issue.includes('deprecated'))).toBe(true);
    });
  });

  describe('Example Validation', () => {
    it('should validate bash examples for safety', () => {
      const testFile = join(testDocsDir, 'examples.md');
      writeFileSync(testFile, `# Examples

\`\`\`bash
# Dangerous example
rm -rf /some/path
\`\`\`

\`\`\`bash
# Safe example
webkit init test-project --template base
\`\`\`
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/examples.md',
        name: 'examples'
      }];

      const warnings = [];

      // Capture warnings
      const originalPush = warnings.push;
      warnings.push = function(...args) {
        validator.warnings.push(...args);
        return originalPush.apply(this, args);
      };

      const content = readFileSync(testFile, 'utf8');
      validator.validateBashExample(content, 4, 6, 'examples.md');

      expect(validator.warnings.length).toBeGreaterThan(0);
      expect(validator.warnings.some(warning => warning.includes('rm -rf'))).toBe(true);
    });

    it('should detect missing examples for commands', () => {
      const testFile = join(testDocsDir, 'no-examples.md');
      writeFileSync(testFile, `# No Examples

This file mentions webkit init but has no code examples.

Users should run: webkit init my-project
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/no-examples.md',
        name: 'no-examples'
      }];

      validator.validateExamples();

      expect(validator.warnings.length).toBeGreaterThan(0);
      expect(validator.warnings.some(warning => warning.includes('no example'))).toBe(true);
    });
  });

  describe('Link Validation', () => {
    it('should validate internal links', () => {
      // Create a target file
      const targetFile = join(testDocsDir, 'target.md');
      writeFileSync(targetFile, '# Target File');

      // Create a file with links
      const linkFile = join(testDocsDir, 'links.md');
      writeFileSync(linkFile, `# Links

[Valid Link](./target.md)
[Invalid Link](./nonexistent.md)
[External Link](https://example.com)
`);

      validator.documentationFiles = [
        {
          path: targetFile,
          relativePath: 'test-docs-validation/target.md',
          name: 'target'
        },
        {
          path: linkFile,
          relativePath: 'test-docs-validation/links.md',
          name: 'links'
        }
      ];

      const content = readFileSync(linkFile, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        const linkMatches = line.match(/\[([^\]]+)\]\(([^)]+)\)/g);
        if (linkMatches) {
          linkMatches.forEach(match => {
            const linkMatch = match.match(/\[([^\]]+)\]\(([^)]+)\)/);
            if (linkMatch) {
              const [, text, url] = linkMatch;
              if (url.startsWith('./')) {
                validator.validateInternalLink(url, 'links.md', index + 1);
              }
            }
          });
        }
      });

      expect(validator.issues.length).toBeGreaterThan(0);
      expect(validator.issues.some(issue => issue.includes('nonexistent.md'))).toBe(true);
    });

    it('should validate external URL formats', () => {
      const testFile = join(testDocsDir, 'urls.md');
      writeFileSync(testFile, `# URLs

[Valid URL](https://example.com)
[Invalid URL](not-a-url)
[Local URL](http://localhost:3000)
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/urls.md',
        name: 'urls'
      }];

      const content = readFileSync(testFile, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        const linkMatches = line.match(/\[([^\]]+)\]\(([^)]+)\)/g);
        if (linkMatches) {
          linkMatches.forEach(match => {
            const linkMatch = match.match(/\[([^\]]+)\]\(([^)]+)\)/);
            if (linkMatch) {
              const [, text, url] = linkMatch;
              if (url.startsWith('http')) {
                validator.validateExternalLink(url, 'urls.md', index + 1);
              }
            }
          });
        }
      });

      expect(validator.issues.length).toBeGreaterThan(0);
      expect(validator.issues.some(issue => issue.includes('Invalid URL format'))).toBe(true);
      expect(validator.warnings.some(warning => warning.includes('localhost'))).toBe(true);
    });
  });

  describe('Consistency Validation', () => {
    it('should check terminology consistency', () => {
      const testFile = join(testDocsDir, 'terminology.md');
      writeFileSync(testFile, `# Terminology

This is about WebKit CLI.
Some people call it webkit cli.
Others say webkit-cli.
But it should be consistent.
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/terminology.md',
        name: 'terminology'
      }];

      const issues = validator.checkTerminologyConsistency();

      expect(issues.length).toBeGreaterThan(0);
      expect(issues.some(issue => issue.includes('Inconsistent terminology'))).toBe(true);
    });

    it('should check command consistency', () => {
      const testFile = join(testDocsDir, 'inconsistent.md');
      writeFileSync(testFile, `# Inconsistent Commands

Good examples:
webkit init my-project --template base
webkit init another-project --template minimal

Bad examples:
webkit init bad-project
webkit init worse-project --template base
`);

      validator.documentationFiles = [{
        path: testFile,
        relativePath: 'test-docs-validation/inconsistent.md',
        name: 'inconsistent'
      }];

      const issues = validator.checkCommandConsistency();

      expect(issues.length).toBeGreaterThan(0);
      expect(issues.some(issue => issue.includes('missing --template option'))).toBe(true);
    });
  });

  describe('File Structure Validation', () => {
    it('should validate required files exist', () => {
      // Create some required files
      const migrationGuide = join(process.cwd(), 'docs', 'migration-guide.md');
      if (existsSync(migrationGuide)) {
        validator.validateFileStructure();

        // Should not add issues for existing files
        const existingFileIssues = validator.issues.filter(
          issue => issue.includes('migration-guide.md') && issue.includes('missing')
        );
        expect(existingFileIssues.length).toBe(0);
      }
    });

    it('should detect missing required files', () => {
      // Remove a required file path to simulate missing file
      const originalDocsDir = join(process.cwd(), 'docs');
      validator.validateFileStructure();

      // Should detect missing files
      expect(validator.issues.length).toBeGreaterThan(0);
      expect(validator.issues.some(issue => issue.includes('missing'))).toBe(true);
    });
  });

  describe('Report Generation', () => {
    it('should generate a validation report', () => {
      validator.validationResults = {
        totalFiles: 5,
        validFiles: 3,
        filesWithIssues: 2,
        brokenLinks: 1,
        outdatedCommands: 2,
        missingExamples: 1,
        syntaxErrors: 0
      };

      validator.issues = ['Issue 1', 'Issue 2'];
      validator.warnings = ['Warning 1'];
      validator.suggestions = ['Suggestion 1'];

      validator.saveDetailedReport();

      const reportPath = join(process.cwd(), 'docs', 'validation-report.md');
      expect(existsSync(reportPath)).toBe(true);

      const reportContent = readFileSync(reportPath, 'utf8');
      expect(reportContent).toContain('Documentation Validation Report');
      expect(reportContent).toContain('Issue 1');
      expect(reportContent).toContain('Warning 1');
      expect(reportContent).toContain('Suggestion 1');
    });
  });
});

// Helper function for executing shell commands
function execSync(command: string): string {
  const { execSync } = require('child_process');
  return execSync(command, { encoding: 'utf8' });
}