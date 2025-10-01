/**
 * Represents a web page created within the WebKit project.
 * Implements the Page entity from the data model.
 */
export class Page {
  readonly pageName: string;
  readonly pagePath: string;
  readonly contentType: 'markdown' | 'svelte' | 'html';
  readonly template?: string;
  readonly creationTimestamp: Date;
  readonly status: 'draft' | 'published' | 'failed';
  readonly buildOutput?: string;
  readonly errors: string[];

  constructor(data: {
    pageName: string;
    pagePath: string;
    contentType: 'markdown' | 'svelte' | 'html';
    template?: string;
    creationTimestamp?: Date;
    status?: 'draft' | 'published' | 'failed';
    buildOutput?: string;
    errors?: string[];
  }) {
    // Validate required fields
    if (!data.pageName || data.pageName.length === 0) {
      throw new Error('Page name is required');
    }

    if (!data.pagePath || data.pagePath.length === 0) {
      throw new Error('Page path is required');
    }

    if (!['markdown', 'svelte', 'html'].includes(data.contentType)) {
      throw new Error('Invalid content type: must be markdown, svelte, or html');
    }

    this.pageName = data.pageName;
    this.pagePath = data.pagePath;
    this.contentType = data.contentType;
    this.template = data.template;
    this.creationTimestamp = data.creationTimestamp || new Date();
    this.status = data.status || 'draft';
    this.buildOutput = data.buildOutput;
    this.errors = data.errors || [];
  }

  /**
   * Create a new Page instance with updated status
   */
  withStatus(status: 'draft' | 'published' | 'failed'): Page {
    return new Page({ ...this, status });
  }

  /**
   * Add build output
   */
  withBuildOutput(buildOutput: string): Page {
    return new Page({ ...this, buildOutput });
  }

  /**
   * Add an error
   */
  withError(error: string): Page {
    return new Page({
      ...this,
      errors: [...this.errors, error],
      status: 'failed'
    });
  }

  /**
   * Check if page is successfully created
   */
  isCreated(): boolean {
    return this.status !== 'failed' && this.errors.length === 0;
  }

  /**
   * Check if page is published
   */
  isPublished(): boolean {
    return this.status === 'published';
  }

  /**
   * Get file extension based on content type
   */
  getFileExtension(): string {
    switch (this.contentType) {
      case 'markdown':
        return '.md';
      case 'svelte':
        return '.svelte';
      case 'html':
        return '.html';
      default:
        return '.html';
    }
  }

  /**
   * Check if file path matches content type
   */
  validateFilePath(): boolean {
    const expectedExtension = this.getFileExtension();
    return this.pagePath.endsWith(expectedExtension);
  }

  /**
   * Get page content from file system
   */
  async getContent(): Promise<string> {
    const fs = await import('fs/promises');
    const path = await import('path');

    try {
      const fullPath = path.join(process.cwd(), this.pagePath);
      const content = await fs.readFile(fullPath, 'utf-8');
      return content;
    } catch (error) {
      throw new Error(`Failed to read page content: ${error}`);
    }
  }

  /**
   * Generate basic page content
   */
  generateBasicContent(): string {
    const title = this.pageName.charAt(0).toUpperCase() + this.pageName.slice(1);

    switch (this.contentType) {
      case 'svelte':
        return `<script>
  export let data;
</script>

<h1>${title}</h1>
<p>This is the ${this.pageName} page.</p>`;

      case 'html':
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
</head>
<body>
    <h1>${title}</h1>
    <p>This is the ${this.pageName} page.</p>
</body>
</html>`;

      case 'markdown':
        return `# ${title}

This is the ${this.pageName} page.`;

      default:
        return '';
    }
  }

  /**
   * Convert to JSON for serialization
   */
  toJSON(): any {
    return {
      pageName: this.pageName,
      pagePath: this.pagePath,
      contentType: this.contentType,
      template: this.template,
      creationTimestamp: this.creationTimestamp.toISOString(),
      status: this.status,
      buildOutput: this.buildOutput,
      errors: this.errors
    };
  }

  /**
   * Create Page from JSON
   */
  static fromJSON(json: any): Page {
    return new Page({
      pageName: json.pageName,
      pagePath: json.pagePath,
      contentType: json.contentType,
      template: json.template,
      creationTimestamp: new Date(json.creationTimestamp),
      status: json.status,
      buildOutput: json.buildOutput,
      errors: json.errors || []
    });
  }

  /**
   * Create a basic page instance
   */
  static createBasic(pageName: string, contentType: 'markdown' | 'svelte' | 'html' = 'svelte'): Page {
    const pagePath = `src/routes/${pageName}/+page.${contentType === 'markdown' ? 'md' : contentType}`;

    return new Page({
      pageName,
      pagePath,
      contentType,
      status: 'draft'
    });
  }

  /**
   * Create a home page instance
   */
  static createHome(): Page {
    return new Page({
      pageName: 'home',
      pagePath: 'src/routes/+page.svelte',
      contentType: 'svelte',
      status: 'published'
    });
  }

  /**
   * Create an about page instance
   */
  static createAbout(): Page {
    return new Page({
      pageName: 'about',
      pagePath: 'src/routes/about/+page.svelte',
      contentType: 'svelte',
      status: 'published'
    });
  }

  /**
   * Create a contact page instance
   */
  static createContact(): Page {
    return new Page({
      pageName: 'contact',
      pagePath: 'src/routes/contact/+page.svelte',
      contentType: 'svelte',
      status: 'published'
    });
  }
}