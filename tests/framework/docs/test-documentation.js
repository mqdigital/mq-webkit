/**
 * Test Documentation Generation System
 * Phase 3.10 - Task T066
 *
 * Provides comprehensive documentation generation capabilities for test suites,
 * including API documentation, test specifications, and user guides.
 */

import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Documentation Types
 */
export const DocumentationType = {
  API_REFERENCE: 'api_reference',
  USER_GUIDE: 'user_guide',
  TEST_SPECIFICATIONS: 'test_specifications',
  DEPLOYMENT_GUIDE: 'deployment_guide',
  TROUBLESHOOTING: 'troubleshooting',
  BEST_PRACTICES: 'best_practices',
  CHANGELOG: 'changelog',
  CONTRIBUTING: 'contributing'
};

/**
 * Documentation Formats
 */
export const DocumentationFormat = {
  MARKDOWN: 'markdown',
  HTML: 'html',
  PDF: 'pdf',
  JSON: 'json',
  OPENAPI: 'openapi',
  ASCII_DOC: 'asciidoc'
};

/**
 * Documentation Sections
 */
export const DocumentationSection = {
  OVERVIEW: 'overview',
  INSTALLATION: 'installation',
  CONFIGURATION: 'configuration',
  USAGE: 'usage',
  API: 'api',
  EXAMPLES: 'examples',
  TESTING: 'testing',
  DEPLOYMENT: 'deployment',
  TROUBLESHOOTING: 'troubleshooting',
  REFERENCE: 'reference',
  APPENDICES: 'appendices'
};

/**
 * Documentation Template
 */
export class DocumentationTemplate {
  constructor({
    name,
    title,
    description = '',
    version = '1.0.0',
    author = '',
    sections = [],
    variables = {},
    styles = {},
    includes = []
  }) {
    this.name = name;
    this.title = title;
    this.description = description;
    this.version = version;
    this.author = author;
    this.sections = sections;
    this.variables = variables;
    this.styles = styles;
    this.includes = includes;
  }
}

/**
 * Documentation Generator
 */
export class DocumentationGenerator {
  constructor(options = {}) {
    this.options = {
      outputDir: options.outputDir || './docs',
      defaultFormat: options.defaultFormat || DocumentationFormat.MARKDOWN,
      includeTableOfContents: options.includeTableOfContents !== false,
      includeIndex: options.includeIndex !== false,
      includeSearch: options.includeSearch !== false,
      templates: options.templates || this.getDefaultTemplates(),
      ...options
    };

    this.templates = new Map();
    this.generatedDocs = new Map();
    this.initializeTemplates();
  }

  getDefaultTemplates() {
    return [
      new DocumentationTemplate({
        name: 'api_reference',
        title: 'API Reference',
        description: 'Complete API documentation',
        sections: [DocumentationSection.OVERVIEW, DocumentationSection.API, DocumentationSection.EXAMPLES]
      }),
      new DocumentationTemplate({
        name: 'user_guide',
        title: 'User Guide',
        description: 'Comprehensive user guide',
        sections: [DocumentationSection.OVERVIEW, DocumentationSection.INSTALLATION, DocumentationSection.CONFIGURATION, DocumentationSection.USAGE]
      }),
      new DocumentationTemplate({
        name: 'test_specifications',
        title: 'Test Specifications',
        description: 'Detailed test specifications',
        sections: [DocumentationSection.OVERVIEW, DocumentationSection.TESTING, DocumentationSection.REFERENCE]
      })
    ];
  }

  initializeTemplates() {
    for (const template of this.options.templates) {
      this.templates.set(template.name, template);
    }
  }

  async generateDocumentation(testData, options = {}) {
    const {
      type = DocumentationType.TEST_SPECIFICATIONS,
      format = this.options.defaultFormat,
      outputPath = null,
      template = null,
      ...docOptions
    } = options;

    // Get or create template
    const docTemplate = template || this.templates.get(type) || this.createTemplateFromData(testData, type);

    // Generate documentation based on format
    let documentation;
    switch (format) {
      case DocumentationFormat.MARKDOWN:
        documentation = await this.generateMarkdown(docTemplate, testData, docOptions);
        break;
      case DocumentationFormat.HTML:
        documentation = await this.generateHtml(docTemplate, testData, docOptions);
        break;
      case DocumentationFormat.JSON:
        documentation = await this.generateJson(docTemplate, testData, docOptions);
        break;
      case DocumentationFormat.OPENAPI:
        documentation = await this.generateOpenApi(docTemplate, testData, docOptions);
        break;
      default:
        throw new Error(`Unsupported documentation format: ${format}`);
    }

    // Save documentation if outputPath is provided
    if (outputPath) {
      await this.saveDocumentation(documentation, outputPath, format);
    }

    // Store generated documentation
    this.generatedDocs.set(`${type}_${format}`, documentation);

    return documentation;
  }

  createTemplateFromData(testData, type) {
    const sections = this.analyzeTestData(testData);

    return new DocumentationTemplate({
      name: type,
      title: this.getTitleForType(type),
      description: this.getDescriptionForType(type),
      sections: sections
    });
  }

  analyzeTestData(testData) {
    const sections = [];

    // Always include overview
    sections.push(DocumentationSection.OVERVIEW);

    // Analyze test data to determine relevant sections
    if (testData.configurations && testData.configurations.length > 0) {
      sections.push(DocumentationSection.CONFIGURATION);
    }

    if (testData.apiEndpoints && testData.apiEndpoints.length > 0) {
      sections.push(DocumentationSection.API);
    }

    if (testData.examples && testData.examples.length > 0) {
      sections.push(DocumentationSection.EXAMPLES);
    }

    if (testData.deployment && Object.keys(testData.deployment).length > 0) {
      sections.push(DocumentationSection.DEPLOYMENT);
    }

    if (testData.tests && testData.tests.length > 0) {
      sections.push(DocumentationSection.TESTING);
    }

    // Always include reference section
    sections.push(DocumentationSection.REFERENCE);

    return sections;
  }

  getTitleForType(type) {
    const titles = {
      [DocumentationType.API_REFERENCE]: 'API Reference Documentation',
      [DocumentationType.USER_GUIDE]: 'User Guide',
      [DocumentationType.TEST_SPECIFICATIONS]: 'Test Specifications',
      [DocumentationType.DEPLOYMENT_GUIDE]: 'Deployment Guide',
      [DocumentationType.TROUBLESHOOTING]: 'Troubleshooting Guide',
      [DocumentationType.BEST_PRACTICES]: 'Best Practices',
      [DocumentationType.CHANGELOG]: 'Changelog',
      [DocumentationType.CONTRIBUTING]: 'Contributing Guide'
    };

    return titles[type] || 'Documentation';
  }

  getDescriptionForType(type) {
    const descriptions = {
      [DocumentationType.API_REFERENCE]: 'Complete API reference with endpoints, parameters, and examples',
      [DocumentationType.USER_GUIDE]: 'Comprehensive guide for using the application',
      [DocumentationType.TEST_SPECIFICATIONS]: 'Detailed test specifications and testing procedures',
      [DocumentationType.DEPLOYMENT_GUIDE]: 'Step-by-step deployment instructions',
      [DocumentationType.TROUBLESHOOTING]: 'Common issues and solutions',
      [DocumentationType.BEST_PRACTICES]: 'Recommended practices and patterns',
      [DocumentationType.CHANGELOG]: 'Version history and changes',
      [DocumentationType.CONTRIBUTING]: 'Guidelines for contributing to the project'
    };

    return descriptions[type] || 'Generated documentation';
  }

  async generateMarkdown(template, testData, options) {
    let markdown = `# ${template.title}\n\n`;

    if (template.description) {
      markdown += `${template.description}\n\n`;
    }

    markdown += `*Generated on ${new Date().toISOString()}*\n\n`;

    // Generate table of contents
    if (this.options.includeTableOfContents) {
      markdown += this.generateTableOfContents(template.sections);
    }

    // Generate sections
    for (const section of template.sections) {
      markdown += this.generateMarkdownSection(section, testData, options);
    }

    return markdown;
  }

  generateTableOfContents(sections) {
    let toc = '## Table of Contents\n\n';

    for (const section of sections) {
      const title = this.getSectionTitle(section);
      const anchor = this.generateAnchor(title);
      toc += `- [${title}](#${anchor})\n`;
    }

    toc += '\n';
    return toc;
  }

  generateMarkdownSection(section, testData, options) {
    const title = this.getSectionTitle(section);
    const anchor = this.generateAnchor(title);

    let content = `## ${title}\n\n`;

    switch (section) {
      case DocumentationSection.OVERVIEW:
        content += this.generateOverviewSection(testData, options);
        break;
      case DocumentationSection.INSTALLATION:
        content += this.generateInstallationSection(testData, options);
        break;
      case DocumentationSection.CONFIGURATION:
        content += this.generateConfigurationSection(testData, options);
        break;
      case DocumentationSection.USAGE:
        content += this.generateUsageSection(testData, options);
        break;
      case DocumentationSection.API:
        content += this.generateApiSection(testData, options);
        break;
      case DocumentationSection.EXAMPLES:
        content += this.generateExamplesSection(testData, options);
        break;
      case DocumentationSection.TESTING:
        content += this.generateTestingSection(testData, options);
        break;
      case DocumentationSection.DEPLOYMENT:
        content += this.generateDeploymentSection(testData, options);
        break;
      case DocumentationSection.TROUBLESHOOTING:
        content += this.generateTroubleshootingSection(testData, options);
        break;
      case DocumentationSection.REFERENCE:
        content += this.generateReferenceSection(testData, options);
        break;
      default:
        content += 'Content for this section is not yet implemented.\n\n';
    }

    return content;
  }

  generateOverviewSection(testData, options) {
    let content = '### Overview\n\n';

    if (testData.description) {
      content += `${testData.description}\n\n`;
    }

    if (testData.features && testData.features.length > 0) {
      content += '#### Key Features\n\n';
      testData.features.forEach(feature => {
        content += `- ${feature}\n`;
      });
      content += '\n';
    }

    if (testData.prerequisites && testData.prerequisites.length > 0) {
      content += '#### Prerequisites\n\n';
      testData.prerequisites.forEach(prereq => {
        content += `- ${prereq}\n`;
      });
      content += '\n';
    }

    return content;
  }

  generateConfigurationSection(testData, options) {
    let content = '### Configuration\n\n';

    if (testData.configurations && testData.configurations.length > 0) {
      content += '#### Configuration Options\n\n';

      testData.configurations.forEach(config => {
        content += `**${config.name}**\n\n`;
        content += `- **Type**: ${config.type || 'string'}\n`;
        content += `- **Default**: ${config.default || 'undefined'}\n`;
        content += `- **Required**: ${config.required ? 'Yes' : 'No'}\n`;

        if (config.description) {
          content += `- **Description**: ${config.description}\n`;
        }

        if (config.example) {
          content += `- **Example**: \`${config.example}\`\n`;
        }

        content += '\n';
      });
    }

    return content;
  }

  generateApiSection(testData, options) {
    let content = '### API Reference\n\n';

    if (testData.apiEndpoints && testData.apiEndpoints.length > 0) {
      testData.apiEndpoints.forEach(endpoint => {
        content += `#### ${endpoint.method} ${endpoint.path}\n\n`;

        if (endpoint.description) {
          content += `${endpoint.description}\n\n`;
        }

        if (endpoint.parameters && endpoint.parameters.length > 0) {
          content += '**Parameters**\n\n';
          content += '| Name | Type | Required | Description |\n';
          content += '|------|------|----------|-------------|\n';

          endpoint.parameters.forEach(param => {
            content += `| ${param.name} | ${param.type} | ${param.required ? 'Yes' : 'No'} | ${param.description || ''} |\n`;
          });

          content += '\n';
        }

        if (endpoint.responses && Object.keys(endpoint.responses).length > 0) {
          content += '**Responses**\n\n';

          Object.entries(endpoint.responses).forEach(([status, response]) => {
            content += `- **${status}**: ${response.description}\n`;
          });

          content += '\n';
        }

        if (endpoint.example) {
          content += '**Example**\n\n';
          content += '```javascript\n';
          content += `${endpoint.example}\n`;
          content += '```\n\n';
        }
      });
    }

    return content;
  }

  generateTestingSection(testData, options) {
    let content = '### Testing\n\n';

    if (testData.tests && testData.tests.length > 0) {
      content += '#### Test Suite Overview\n\n';
      content += `Total Tests: ${testData.tests.length}\n\n`;

      // Group tests by category
      const testCategories = this.groupTestsByCategory(testData.tests);

      Object.entries(testCategories).forEach(([category, tests]) => {
        content += `**${category}** (${tests.length} tests)\n\n`;

        tests.forEach(test => {
          content += `- ${test.name}`;
          if (test.description) {
            content += ` - ${test.description}`;
          }
          content += '\n';
        });

        content += '\n';
      });
    }

    if (testData.testCommands && testData.testCommands.length > 0) {
      content += '#### Test Commands\n\n';

      testData.testCommands.forEach(command => {
        content += `**${command.name}**\n\n`;
        content += `\`\`\`bash\n${command.command}\n\`\`\`\n\n`;

        if (command.description) {
          content += `${command.description}\n\n`;
        }
      });
    }

    return content;
  }

  groupTestsByCategory(tests) {
    const categories = {};

    tests.forEach(test => {
      const category = test.category || 'uncategorized';
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(test);
    });

    return categories;
  }

  generateExamplesSection(testData, options) {
    let content = '### Examples\n\n';

    if (testData.examples && testData.examples.length > 0) {
      testData.examples.forEach(example => {
        content += `#### ${example.title}\n\n`;

        if (example.description) {
          content += `${example.description}\n\n`;
        }

        if (example.code) {
          content += '```javascript\n';
          content += `${example.code}\n`;
          content += '```\n\n';
        }

        if (example.output) {
          content += '**Output**:\n\n';
          content += '```\n';
          content += `${example.output}\n`;
          content += '```\n\n';
        }
      });
    }

    return content;
  }

  generateUsageSection(testData, options) {
    let content = '### Usage\n\n';

    if (testData.usage && testData.usage.basic) {
      content += '#### Basic Usage\n\n';
      content += '```javascript\n';
      content += `${testData.usage.basic}\n`;
      content += '```\n\n';
    }

    if (testData.usage && testData.usage.advanced) {
      content += '#### Advanced Usage\n\n';
      content += '```javascript\n';
      content += `${testData.usage.advanced}\n`;
      content += '```\n\n';
    }

    return content;
  }

  generateInstallationSection(testData, options) {
    let content = '### Installation\n\n';

    content += '#### Prerequisites\n\n';
    content += '- Node.js (v14 or higher)\n';
    content += '- npm or yarn package manager\n\n';

    content += '#### Install Package\n\n';
    content += '```bash\n';
    content += 'npm install your-package\n';
    content += '```\n\n';

    content += 'or\n\n';
    content += '```bash\n';
    content += 'yarn add your-package\n';
    content += '```\n\n';

    return content;
  }

  generateDeploymentSection(testData, options) {
    let content = '### Deployment\n\n';

    content += '#### Environment Setup\n\n';
    content += '1. Set up your environment variables:\n\n';
    content += '```bash\n';
    content += 'NODE_ENV=production\n';
    content += 'API_KEY=your-api-key\n';
    content += '```\n\n';

    content += '#### Build and Deploy\n\n';
    content += '```bash\n';
    content += 'npm run build\n';
    content += 'npm run deploy\n';
    content += '```\n\n';

    return content;
  }

  generateTroubleshootingSection(testData, options) {
    let content = '### Troubleshooting\n\n';

    content += '#### Common Issues\n\n';
    content += '**Installation Issues**\n\n';
    content += 'If you encounter installation issues:\n';
    content += '- Clear npm cache: `npm cache clean --force`\n';
    content += '- Delete node_modules and reinstall: `rm -rf node_modules && npm install`\n\n';

    content += '**Runtime Issues**\n\n';
    content += 'If you encounter runtime issues:\n';
    content += '- Check environment variables\n';
    content += '- Verify configuration settings\n';
    content += '- Check logs for error messages\n\n';

    return content;
  }

  generateReferenceSection(testData, options) {
    let content = '### Reference\n\n';

    if (testData.reference && testData.reference.classes) {
      content += '#### Classes\n\n';

      testData.reference.classes.forEach(cls => {
        content += `**${cls.name}**\n\n`;

        if (cls.description) {
          content += `${cls.description}\n\n`;
        }

        if (cls.methods && cls.methods.length > 0) {
          content += 'Methods:\n';
          cls.methods.forEach(method => {
            content += `- \`${method.name}(${method.parameters || ''})\`: ${method.description || ''}\n`;
          });
          content += '\n';
        }
      });
    }

    return content;
  }

  getSectionTitle(section) {
    const titles = {
      [DocumentationSection.OVERVIEW]: 'Overview',
      [DocumentationSection.INSTALLATION]: 'Installation',
      [DocumentationSection.CONFIGURATION]: 'Configuration',
      [DocumentationSection.USAGE]: 'Usage',
      [DocumentationSection.API]: 'API Reference',
      [DocumentationSection.EXAMPLES]: 'Examples',
      [DocumentationSection.TESTING]: 'Testing',
      [DocumentationSection.DEPLOYMENT]: 'Deployment',
      [DocumentationSection.TROUBLESHOOTING]: 'Troubleshooting',
      [DocumentationSection.REFERENCE]: 'Reference',
      [DocumentationSection.APPENDICES]: 'Appendices'
    };

    return titles[section] || section;
  }

  generateAnchor(text) {
    return text.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  async generateHtml(template, testData, options) {
    const markdown = await this.generateMarkdown(template, testData, options);

    // Simple markdown to HTML conversion
    let html = markdown
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^\*(.*)$/gim, '<em>$1</em>')
      .replace(/^\*\*(.*)$/gim, '<strong>$1</strong>')
      .replace(/^`(.*)`$/gim, '<code>$1</code>')
      .replace(/^```javascript\n([\s\S]*?)```$/gim, '<pre><code class="javascript">$1</code></pre>')
      .replace(/^```\n([\s\S]*?)```$/gim, '<pre><code>$1</code></pre>')
      .replace(/^- (.*)$/gim, '<li>$1</li>')
      .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(?!<[h|u|p])/gm, '<p>')
      .replace(/<p><\/p>/g, '');

    // Wrap in HTML document
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.title}</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; margin: 0; padding: 20px; }
        .container { max-width: 1200px; margin: 0 auto; }
        h1, h2, h3 { color: #2c3e50; }
        code { background: #f4f4f4; padding: 2px 4px; border-radius: 3px; }
        pre { background: #f4f4f4; padding: 15px; border-radius: 5px; overflow-x: auto; }
        pre code { background: none; padding: 0; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
    </style>
</head>
<body>
    <div class="container">
        ${html}
    </div>
</body>
</html>`;
  }

  async generateJson(template, testData, options) {
    const documentation = {
      template: {
        name: template.name,
        title: template.title,
        description: template.description,
        version: template.version,
        author: template.author,
        sections: template.sections
      },
      testData,
      generatedAt: new Date().toISOString(),
      format: 'json'
    };

    return JSON.stringify(documentation, null, 2);
  }

  async generateOpenApi(template, testData, options) {
    const openApiSpec = {
      openapi: '3.0.0',
      info: {
        title: template.title,
        description: template.description,
        version: template.version
      },
      paths: {},
      components: {
        schemas: {}
      }
    };

    // Generate OpenAPI paths from API endpoints
    if (testData.apiEndpoints) {
      testData.apiEndpoints.forEach(endpoint => {
        if (!openApiSpec.paths[endpoint.path]) {
          openApiSpec.paths[endpoint.path] = {};
        }

        openApiSpec.paths[endpoint.path][endpoint.method.toLowerCase()] = {
          summary: endpoint.description || '',
          responses: this.generateOpenApiResponses(endpoint.responses)
        };

        if (endpoint.parameters) {
          openApiSpec.paths[endpoint.path][endpoint.method.toLowerCase()].parameters = endpoint.parameters.map(param => ({
            name: param.name,
            in: param.in || 'query',
            required: param.required || false,
            type: param.type || 'string',
            description: param.description || ''
          }));
        }
      });
    }

    return JSON.stringify(openApiSpec, null, 2);
  }

  generateOpenApiResponses(responses) {
    if (!responses) return {};

    const openApiResponses = {};

    Object.entries(responses).forEach(([status, response]) => {
      openApiResponses[status] = {
        description: response.description || '',
        content: {
          'application/json': {
            schema: {
              type: 'object'
            }
          }
        }
      };
    });

    return openApiResponses;
  }

  async saveDocumentation(documentation, outputPath, format) {
    // Ensure output directory exists
    const dir = path.dirname(outputPath);
    await fs.mkdir(dir, { recursive: true });

    // Write documentation file
    await fs.writeFile(outputPath, documentation);
  }

  async generateCompleteDocumentation(testData, outputDir) {
    const generatedDocs = [];

    // Generate documentation for each type
    for (const [templateName, template] of this.templates) {
      const outputPath = path.join(outputDir, `${templateName}.md`);
      const documentation = await this.generateDocumentation(testData, {
        type: templateName,
        format: DocumentationFormat.MARKDOWN,
        outputPath
      });

      generatedDocs.push({
        type: templateName,
        format: DocumentationFormat.MARKDOWN,
        path: outputPath,
        template: template.name
      });
    }

    // Generate index file
    if (this.options.includeIndex) {
      const indexPath = path.join(outputDir, 'index.md');
      const indexContent = this.generateIndex(generatedDocs);
      await fs.writeFile(indexPath, indexContent);
    }

    return generatedDocs;
  }

  generateIndex(generatedDocs) {
    let index = '# Documentation Index\n\n';
    index += '*Generated on ' + new Date().toISOString() + '*\n\n';

    index += '## Available Documentation\n\n';

    generatedDocs.forEach(doc => {
      const title = doc.template.charAt(0).toUpperCase() + doc.template.slice(1).replace(/_/g, ' ');
      index += `- [${title}](${path.basename(doc.path)})\n`;
    });

    return index;
  }

  clearGeneratedDocs() {
    this.generatedDocs.clear();
  }

  getGeneratedDocs() {
    return Array.from(this.generatedDocs.entries()).map(([key, value]) => ({
      key,
      content: value
    }));
  }
}

// Export default instance
export default new DocumentationGenerator();