#!/usr/bin/env node

/**
 * Automated Documentation Validation Script
 *
 * This script validates documentation files for consistency,
 * completeness, and accuracy against the actual CLI implementation.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join, dirname, basename, extname } from 'path';
import { execSync } from 'child_process';

class DocumentationValidator {
  constructor() {
    this.issues = [];
    this.warnings = [];
    this.suggestions = [];
    this.cliCommands = this.extractCLICCommands();
    this.documentationFiles = this.findDocumentationFiles();
    this.validationResults = {
      totalFiles: 0,
      validFiles: 0,
      filesWithIssues: 0,
      brokenLinks: 0,
      outdatedCommands: 0,
      missingExamples: 0,
      syntaxErrors: 0
    };
  }

  /**
   * Extract all available CLI commands from the implementation
   */
  extractCLICCommands() {
    try {
      // Get help output to extract available commands
      const helpOutput = execSync('npx tsx src/cli/index.ts --help', {
        encoding: 'utf8',
        cwd: process.cwd(),
        timeout: 10000
      });

      // Parse commands from help output
      const commands = [];
      const commandLines = helpOutput.split('\n').filter(line =>
        line.trim() && !line.startsWith(' ') && !line.startsWith('-') && line.includes(' ')
      );

      commandLines.forEach(line => {
        const match = line.match(/^(\w+)\s+(.+)$/);
        if (match) {
          commands.push({
            name: match[1],
            description: match[2].trim()
          });
        }
      });

      // Add known commands that might not be in help
      const knownCommands = ['init', 'component', 'health', 'config', 'build', 'dev', 'test'];
      knownCommands.forEach(cmd => {
        if (!commands.find(c => c.name === cmd)) {
          commands.push({
            name: cmd,
            description: 'Known command'
          });
        }
      });

      return commands;
    } catch (error) {
      console.warn('Warning: Could not extract CLI commands:', error.message);
      return [
        { name: 'init', description: 'Initialize a new project' },
        { name: 'component', description: 'Add components to project' },
        { name: 'health', description: 'Check project health' },
        { name: 'config', description: 'Manage configuration' },
        { name: 'build', description: 'Build project' },
        { name: 'dev', description: 'Start development server' },
        { name: 'test', description: 'Run tests' }
      ];
    }
  }

  /**
   * Find all documentation files
   */
  findDocumentationFiles() {
    const docsDir = join(process.cwd(), 'docs');
    const files = [];

    if (!existsSync(docsDir)) {
      this.issues.push('Documentation directory not found');
      return files;
    }

    const scanDirectory = (dir) => {
      const items = readdirSync(dir);

      items.forEach(item => {
        const fullPath = join(dir, item);
        const stats = statSync(fullPath);

        if (stats.isDirectory()) {
          scanDirectory(fullPath);
        } else if (stats.isFile() && extname(item) === '.md') {
          files.push({
            path: fullPath,
            relativePath: fullPath.replace(process.cwd() + '/', ''),
            name: basename(item, '.md')
          });
        }
      });
    };

    scanDirectory(docsDir);
    return files;
  }

  /**
   * Validate all documentation files
   */
  async validateAll() {
    console.log('🔍 Starting documentation validation...\n');

    // Validate file existence and basic structure
    this.validateFileStructure();

    // Validate command documentation
    this.validateCommandDocumentation();

    // Validate examples and code blocks
    this.validateExamples();

    // Validate links and references
    this.validateLinks();

    // Check for consistency across files
    this.validateConsistency();

    // Generate report
    this.generateReport();

    return {
      isValid: this.issues.length === 0,
      issues: this.issues,
      warnings: this.warnings,
      suggestions: this.suggestions,
      results: this.validationResults
    };
  }

  /**
   * Validate basic file structure
   */
  validateFileStructure() {
    console.log('📁 Validating file structure...');

    const requiredFiles = [
      'docs/migration-guide.md',
      'docs/quick-start-migration.md',
      'docs/webkit-test.md'
    ];

    requiredFiles.forEach(filePath => {
      const fullPath = join(process.cwd(), filePath);
      if (!existsSync(fullPath)) {
        this.issues.push(`Required documentation file missing: ${filePath}`);
        this.validationResults.syntaxErrors++;
      } else {
        this.validationResults.validFiles++;
      }
      this.validationResults.totalFiles++;
    });

    // Check if documentation files have proper headers
    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');
      if (!content.startsWith('#')) {
        this.warnings.push(`File ${file.relativePath} should start with a header (#)`);
      }
    });

    console.log(`✅ File structure validation complete`);
  }

  /**
   * Validate command documentation
   */
  validateCommandDocumentation() {
    console.log('⚡ Validating command documentation...');

    // Check if all CLI commands are documented
    const documentedCommands = new Set();

    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');

      // Look for command references
      this.cliCommands.forEach(command => {
        const commandRegex = new RegExp(`\\b${command.name}\\b`, 'g');
        if (commandRegex.test(content)) {
          documentedCommands.add(command.name);
        }
      });
    });

    // Find undocumented commands
    this.cliCommands.forEach(command => {
      if (!documentedCommands.has(command.name)) {
        this.issues.push(`CLI command '${command.name}' is not documented`);
        this.validationResults.outdatedCommands++;
      }
    });

    // Check for deprecated or incorrect command usage
    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Check for common command syntax issues
        const codeBlockMatch = line.match(/^```bash\n([\s\S]*?)\n```$/);
        if (codeBlockMatch) {
          const commands = codeBlockMatch[1].split('\n');
          commands.forEach(cmd => {
            if (cmd.trim().startsWith('webkit ')) {
              this.validateCommandSyntax(cmd.trim(), file.relativePath, index + 1);
            }
          });
        }

        // Check for inline command references
        const inlineMatch = line.match(/`webkit (\w+)`/);
        if (inlineMatch) {
          const command = inlineMatch[1];
          if (!this.cliCommands.find(c => c.name === command)) {
            this.warnings.push(`Unknown command '${command}' referenced in ${file.relativePath}:${index + 1}`);
          }
        }
      });
    });

    console.log(`✅ Command documentation validation complete`);
  }

  /**
   * Validate specific command syntax
   */
  validateCommandSyntax(command, filePath, lineNumber) {
    const parts = command.split(' ');
    const cliCommand = parts[1]; // Skip 'webkit'

    // Check for deprecated options
    const deprecatedOptions = ['--old-flag', '--deprecated-option'];
    deprecatedOptions.forEach(option => {
      if (command.includes(option)) {
        this.issues.push(`Deprecated option '${option}' found in ${filePath}:${lineNumber}`);
        this.validationResults.outdatedCommands++;
      }
    });

    // Validate init command syntax
    if (cliCommand === 'init') {
      if (!command.includes('--template')) {
        this.warnings.push(`Init command missing --template option in ${filePath}:${lineNumber}`);
      }
    }

    // Validate health command syntax
    if (cliCommand === 'health') {
      const validOptions = ['--detailed', '--environment', '--json'];
      const hasValidOption = validOptions.some(opt => command.includes(opt));
      if (!hasValidOption) {
        this.suggestions.push(`Consider adding health options like --detailed in ${filePath}:${lineNumber}`);
      }
    }
  }

  /**
   * Validate examples and code blocks
   */
  validateExamples() {
    console.log('💻 Validating examples and code blocks...');

    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');
      const lines = content.split('\n');
      let inCodeBlock = false;
      let codeBlockStart = 0;
      let codeBlockLanguage = '';

      lines.forEach((line, index) => {
        // Detect code block start
        if (line.startsWith('```')) {
          if (!inCodeBlock) {
            inCodeBlock = true;
            codeBlockStart = index + 1;
            codeBlockLanguage = line.slice(3).trim();
          } else {
            inCodeBlock = false;

            // Validate code block
            if (codeBlockLanguage === 'bash' || codeBlockLanguage === 'shell') {
              this.validateBashExample(content, codeBlockStart, index, file.relativePath);
            }
          }
        }
      });

      // Check for missing examples in command documentation
      if (content.includes('webkit init') && !content.includes('```bash')) {
        this.warnings.push(`Command usage found but no example in ${file.relativePath}`);
        this.validationResults.missingExamples++;
      }
    });

    console.log(`✅ Example validation complete`);
  }

  /**
   * Validate bash/shell examples
   */
  validateBashExample(content, startLine, endLine, filePath) {
    const lines = content.split('\n');
    const exampleLines = lines.slice(startLine, endLine);
    const example = exampleLines.join('\n');

    // Check for common issues
    if (example.includes('sudo') && !filePath.includes('installation')) {
      this.warnings.push(`Consider avoiding 'sudo' in example: ${filePath}:${startLine}`);
    }

    if (example.includes('rm -rf') && !example.includes('test-')) {
      this.warnings.push(`Potentially dangerous 'rm -rf' command in example: ${filePath}:${startLine}`);
    }

    // Check if commands are testable
    const testableCommands = exampleLines.filter(line =>
      line.trim().startsWith('webkit ') && !line.includes('#')
    );

    testableCommands.forEach(cmd => {
      try {
        // Try to validate command syntax (dry run if possible)
        const cleanCmd = cmd.replace(/\$\{.*?\}/g, 'test-value'); // Replace variables
        if (cleanCmd.includes('--template') && cleanCmd.includes('test-')) {
          // This looks like a safe test command
        }
      } catch (error) {
        this.warnings.push(`Command might not be testable: ${cmd.trim()} in ${filePath}:${startLine}`);
      }
    });
  }

  /**
   * Validate links and references
   */
  validateLinks() {
    console.log('🔗 Validating links and references...');

    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Check for markdown links
        const linkMatches = line.match(/\[([^\]]+)\]\(([^)]+)\)/g);
        if (linkMatches) {
          linkMatches.forEach(match => {
            const linkMatch = match.match(/\[([^\]]+)\]\(([^)]+)\)/);
            if (linkMatch) {
              const [, text, url] = linkMatch;

              // Check for broken internal links
              if (url.startsWith('./') || url.startsWith('../') || url.startsWith('#')) {
                this.validateInternalLink(url, file.relativePath, index + 1);
              }

              // Check for external links (basic validation)
              if (url.startsWith('http')) {
                this.validateExternalLink(url, file.relativePath, index + 1);
              }
            }
          });
        }
      });
    });

    console.log(`✅ Link validation complete`);
  }

  /**
   * Validate internal links
   */
  validateInternalLink(url, filePath, lineNumber) {
    if (url.startsWith('#')) {
      // Anchor link - skip validation for now
      return;
    }

    // Resolve relative path
    const currentDir = dirname(join(process.cwd(), filePath));
    const targetPath = join(currentDir, url).split('#')[0]; // Remove anchor

    if (!existsSync(targetPath)) {
      this.issues.push(`Broken internal link: ${url} in ${filePath}:${lineNumber}`);
      this.validationResults.brokenLinks++;
    }
  }

  /**
   * Validate external links (basic check)
   */
  validateExternalLink(url, filePath, lineNumber) {
    // Basic URL format validation
    try {
      new URL(url);
    } catch (error) {
      this.issues.push(`Invalid URL format: ${url} in ${filePath}:${lineNumber}`);
      this.validationResults.brokenLinks++;
    }

    // Check for common problematic URLs
    if (url.includes('localhost') || url.includes('127.0.0.1')) {
      this.warnings.push(`Localhost URL found in documentation: ${url} in ${filePath}:${lineNumber}`);
    }
  }

  /**
   * Validate consistency across documentation files
   */
  validateConsistency() {
    console.log('🔄 Validating consistency across files...');

    // Check for consistent terminology
    const terminologyIssues = this.checkTerminologyConsistency();
    this.warnings.push(...terminologyIssues);

    // Check for consistent command usage patterns
    const commandConsistencyIssues = this.checkCommandConsistency();
    this.issues.push(...commandConsistencyIssues);

    console.log(`✅ Consistency validation complete`);
  }

  /**
   * Check terminology consistency
   */
  checkTerminologyConsistency() {
    const issues = [];
    const terminology = {
      'WebKit CLI': [],
      'webkit cli': [],
      'WebKit cli': [],
      'webkit-cli': []
    };

    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');

      Object.keys(terminology).forEach(term => {
        const regex = new RegExp(term, 'gi');
        const matches = content.match(regex);
        if (matches) {
          terminology[term].push({ file: file.relativePath, count: matches.length });
        }
      });
    });

    // Check for inconsistent terminology usage
    const totalUses = Object.values(terminology).reduce((sum, uses) =>
      sum + uses.reduce((fileSum, use) => fileSum + use.count, 0), 0
    );

    if (totalUses > 0) {
      const preferredTerm = 'WebKit CLI';
      const preferredUses = terminology[preferredTerm].reduce((sum, use) => sum + use.count, 0);
      const preferredPercentage = (preferredUses / totalUses) * 100;

      if (preferredPercentage < 80) {
        issues.push(`Inconsistent terminology usage. Use '${preferredTerm}' consistently (${preferredPercentage.toFixed(1)}% usage)`);
      }
    }

    return issues;
  }

  /**
   * Check command consistency
   */
  checkCommandConsistency() {
    const issues = [];

    // Check if init command consistently uses --template option
    this.documentationFiles.forEach(file => {
      const content = readFileSync(file.path, 'utf8');
      const initMatches = content.match(/webkit init [^\n]+/g);

      if (initMatches) {
        const withoutTemplate = initMatches.filter(match => !match.includes('--template'));
        if (withoutTemplate.length > 0) {
          issues.push(`Inconsistent init command usage in ${file.relativePath}. Some examples missing --template option`);
        }
      }
    });

    return issues;
  }

  /**
   * Generate validation report
   */
  generateReport() {
    console.log('\n📊 Documentation Validation Report');
    console.log('='.repeat(50));

    // Summary statistics
    console.log('\n📈 Summary:');
    console.log(`  Total files checked: ${this.validationResults.totalFiles}`);
    console.log(`  Valid files: ${this.validationResults.validFiles}`);
    console.log(`  Files with issues: ${this.validationResults.filesWithIssues}`);
    console.log(`  Broken links: ${this.validationResults.brokenLinks}`);
    console.log(`  Outdated commands: ${this.validationResults.outdatedCommands}`);
    console.log(`  Missing examples: ${this.validationResults.missingExamples}`);
    console.log(`  Syntax errors: ${this.validationResults.syntaxErrors}`);

    // Issues
    if (this.issues.length > 0) {
      console.log('\n❌ Issues:');
      this.issues.forEach((issue, index) => {
        console.log(`  ${index + 1}. ${issue}`);
      });
    }

    // Warnings
    if (this.warnings.length > 0) {
      console.log('\n⚠️  Warnings:');
      this.warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning}`);
      });
    }

    // Suggestions
    if (this.suggestions.length > 0) {
      console.log('\n💡 Suggestions:');
      this.suggestions.forEach((suggestion, index) => {
        console.log(`  ${index + 1}. ${suggestion}`);
      });
    }

    // Overall result
    const isValid = this.issues.length === 0;
    console.log('\n🎯 Overall Result:');
    if (isValid) {
      console.log('  ✅ Documentation validation PASSED');
    } else {
      console.log(`  ❌ Documentation validation FAILED (${this.issues.length} issues)`);
    }

    // Save detailed report
    this.saveDetailedReport();

    console.log('\n📄 Detailed report saved to: docs/validation-report.md');
  }

  /**
   * Save detailed validation report
   */
  saveDetailedReport() {
    const reportContent = `# Documentation Validation Report

Generated on: ${new Date().toISOString()}
Validator: Automated Documentation Validation Script

## Summary

- **Total Files**: ${this.validationResults.totalFiles}
- **Valid Files**: ${this.validationResults.validFiles}
- **Files with Issues**: ${this.validationResults.filesWithIssues}
- **Broken Links**: ${this.validationResults.brokenLinks}
- **Outdated Commands**: ${this.validationResults.outdatedCommands}
- **Missing Examples**: ${this.validationResults.missingExamples}
- **Syntax Errors**: ${this.validationResults.syntaxErrors}

## Issues (${this.issues.length})

${this.issues.map((issue, index) => `${index + 1}. ${issue}`).join('\n')}

## Warnings (${this.warnings.length})

${this.warnings.map((warning, index) => `${index + 1}. ${warning}`).join('\n')}

## Suggestions (${this.suggestions.length})

${this.suggestions.map((suggestion, index) => `${index + 1}. ${suggestion}`).join('\n')}

## Files Validated

${this.documentationFiles.map(file => `- ${file.relativePath}`).join('\n')}

## CLI Commands Found

${this.cliCommands.map(cmd => `- \`${cmd.name}\`: ${cmd.description}`).join('\n')}

---

*This report was generated automatically. Please review and address any issues found.*
`;

    const reportPath = join(process.cwd(), 'docs', 'validation-report.md');
    writeFileSync(reportPath, reportContent);
  }
}

// Main execution
async function main() {
  try {
    const validator = new DocumentationValidator();
    const result = await validator.validateAll();

    // Exit with appropriate code
    process.exit(result.isValid ? 0 : 1);
  } catch (error) {
    console.error('Validation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { DocumentationValidator };