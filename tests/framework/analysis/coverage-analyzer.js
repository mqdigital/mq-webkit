import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'fs';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export class CoverageAnalyzer {
  constructor(options = {}) {
    this.options = {
      sourceDir: options.sourceDir || join(__dirname, '../../../src'),
      testDir: options.testDir || join(__dirname, '../../../tests'),
      outputDir: options.outputDir || join(__dirname, '../../../coverage'),
      thresholds: {
        statement: options.thresholds?.statement || 80,
        branch: options.thresholds?.branch || 80,
        function: options.thresholds?.function || 80,
        line: options.thresholds?.line || 80
      },
      includePatterns: options.includePatterns || ['**/*.js', '**/*.ts'],
      excludePatterns: options.excludePatterns || ['**/*.test.js', '**/*.spec.js', '**/node_modules/**'],
      enableInstrumentation: options.enableInstrumentation !== false,
      generateReports: options.generateReports !== false,
      trackComplexity: options.trackComplexity !== false,
      trackDependencies: options.trackDependencies !== false,
      ...options
    };

    this.coverageData = {
      files: {},
      summary: {
        totalFiles: 0,
        coveredFiles: 0,
        totalStatements: 0,
        coveredStatements: 0,
        totalBranches: 0,
        coveredBranches: 0,
        totalFunctions: 0,
        coveredFunctions: 0,
        totalLines: 0,
        coveredLines: 0
      },
      complexity: {},
      dependencies: {},
      trends: []
    };

    this.instrumentedFiles = new Set();
    this.complexityCache = new Map();
    this.dependencyGraph = new Map();

    this.ensureOutputDirectory();
    this.buildDependencyGraph();
  }

  ensureOutputDirectory() {
    if (!existsSync(this.options.outputDir)) {
      mkdirSync(this.options.outputDir, { recursive: true });
    }
  }

  async analyze() {
    console.log('Starting coverage analysis...');

    if (this.options.enableInstrumentation) {
      await this.instrumentFiles();
    }

    await this.collectCoverageData();
    await this.calculateComplexity();
    await this.analyzeDependencies();

    const analysis = this.generateAnalysis();

    if (this.options.generateReports) {
      await this.generateReports(analysis);
    }

    return analysis;
  }

  async instrumentFiles() {
    console.log('Instrumenting files for coverage tracking...');

    const sourceFiles = this.findSourceFiles();

    for (const file of sourceFiles) {
      await this.instrumentFile(file);
    }

    console.log(`Instrumented ${this.instrumentedFiles.size} files`);
  }

  findSourceFiles() {
    const files = [];

    const scanDirectory = (dir) => {
      const items = readdirSync(dir);

      for (const item of items) {
        const fullPath = join(dir, item);
        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
          if (!this.shouldExclude(fullPath)) {
            scanDirectory(fullPath);
          }
        } else if (this.shouldInclude(fullPath)) {
          files.push(fullPath);
        }
      }
    };

    if (existsSync(this.options.sourceDir)) {
      scanDirectory(this.options.sourceDir);
    }

    return files;
  }

  shouldInclude(filePath) {
    const fileName = filePath.split('/').pop();

    return this.options.includePatterns.some(pattern => {
      const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'));
      return regex.test(fileName);
    });
  }

  shouldExclude(filePath) {
    return this.options.excludePatterns.some(pattern => {
      const regex = new RegExp(pattern.replace(/\*\*/g, '.*').replace(/\*/g, '[^/]*'));
      return regex.test(filePath);
    });
  }

  async instrumentFile(filePath) {
    try {
      const content = readFileSync(filePath, 'utf8');
      const instrumentedContent = this.addCoverageInstrumentation(content, filePath);

      const relativePath = this.getRelativePath(filePath);
      this.coverageData.files[relativePath] = {
        path: relativePath,
        fullPath: filePath,
        statements: [],
        branches: [],
        functions: [],
        lines: new Set(),
        executed: new Set(),
        complexity: 0,
        dependencies: []
      };

      this.instrumentedFiles.add(relativePath);
    } catch (error) {
      console.warn(`Failed to instrument file ${filePath}:`, error.message);
    }
  }

  addCoverageInstrumentation(content, filePath) {
    const lines = content.split('\n');
    const instrumentedLines = [];
    let statementId = 0;
    let branchId = 0;
    let functionId = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      if (this.isExecutableLine(line)) {
        const statementVar = `__cov_${this.getRelativePath(filePath).replace(/[^a-zA-Z0-9]/g, '_')}_${statementId++}`;
        instrumentedLines.push(`global.${statementVar} = (global.${statementVar} || 0) + 1;`);
        instrumentedLines.push(line);
      } else {
        instrumentedLines.push(line);
      }

      if (this.isBranchPoint(line)) {
        const branchVar = `__cov_branch_${this.getRelativePath(filePath).replace(/[^a-zA-Z0-9]/g, '_')}_${branchId++}`;
        instrumentedLines.push(`global.${branchVar} = (global.${branchVar} || 0) + 1;`);
      }

      if (this.isFunctionDeclaration(line)) {
        const functionVar = `__cov_func_${this.getRelativePath(filePath).replace(/[^a-zA-Z0-9]/g, '_')}_${functionId++}`;
        instrumentedLines.push(`global.${functionVar} = (global.${functionVar} || 0) + 1;`);
      }
    }

    return instrumentedLines.join('\n');
  }

  isExecutableLine(line) {
    const trimmed = line.trim();
    return trimmed &&
           !trimmed.startsWith('//') &&
           !trimmed.startsWith('*') &&
           !trimmed.startsWith('}') &&
           !trimmed.startsWith('{') &&
           !trimmed.startsWith('import') &&
           !trimmed.startsWith('export') &&
           !trimmed.startsWith('const') &&
           !trimmed.startsWith('let') &&
           !trimmed.startsWith('var') &&
           !trimmed.startsWith('function') &&
           !trimmed.startsWith('class') &&
           trimmed !== '' &&
           trimmed !== ';';
  }

  isBranchPoint(line) {
    const trimmed = line.trim();
    return trimmed.includes('if') ||
           trimmed.includes('else') ||
           trimmed.includes('switch') ||
           trimmed.includes('case') ||
           trimmed.includes('while') ||
           trimmed.includes('for') ||
           trimmed.includes('try') ||
           trimmed.includes('catch');
  }

  isFunctionDeclaration(line) {
    const trimmed = line.trim();
    return trimmed.startsWith('function ') ||
           trimmed.includes('=>') ||
           (trimmed.includes('function(') && !trimmed.includes('=>'));
  }

  getRelativePath(filePath) {
    return filePath.replace(this.options.sourceDir + '/', '');
  }

  async collectCoverageData() {
    console.log('Collecting coverage data...');

    const globalCoverage = this.collectGlobalCoverage();
    this.processCoverageData(globalCoverage);

    this.calculateSummary();
  }

  collectGlobalCoverage() {
    const coverage = {};

    if (typeof global !== 'undefined') {
      Object.keys(global).forEach(key => {
        if (key.startsWith('__cov_')) {
          coverage[key] = global[key];
        }
      });
    }

    return coverage;
  }

  processCoverageData(coverageData) {
    Object.entries(this.coverageData.files).forEach(([filePath, fileData]) => {
      const filePrefix = filePath.replace(/[^a-zA-Z0-9]/g, '_');

      Object.keys(coverageData).forEach(key => {
        if (key.includes(filePrefix)) {
          const value = coverageData[key];

          if (key.includes('_branch_')) {
            fileData.branches.push({ id: key, hits: value });
            this.coverageData.summary.totalBranches++;
            if (value > 0) this.coverageData.summary.coveredBranches++;
          } else if (key.includes('_func_')) {
            fileData.functions.push({ id: key, hits: value });
            this.coverageData.summary.totalFunctions++;
            if (value > 0) this.coverageData.summary.coveredFunctions++;
          } else {
            fileData.statements.push({ id: key, hits: value });
            this.coverageData.summary.totalStatements++;
            if (value > 0) this.coverageData.summary.coveredStatements++;
          }
        }
      });

      fileData.executed = new Set(
        [...fileData.statements, ...fileData.branches, ...fileData.functions]
          .filter(item => item.hits > 0)
          .map(item => item.id)
      );
    });
  }

  calculateSummary() {
    const files = Object.values(this.coverageData.files);

    this.coverageData.summary.totalFiles = files.length;
    this.coverageData.summary.coveredFiles = files.filter(file =>
      file.statements.length > 0 && file.statements.every(stmt => stmt.hits > 0)
    ).length;

    const totalLines = files.reduce((sum, file) => sum + this.countLines(file.fullPath), 0);
    const coveredLines = files.reduce((sum, file) => {
      return sum + file.lines.size;
    }, 0);

    this.coverageData.summary.totalLines = totalLines;
    this.coverageData.summary.coveredLines = coveredLines;
  }

  countLines(filePath) {
    try {
      const content = readFileSync(filePath, 'utf8');
      return content.split('\n').length;
    } catch (error) {
      return 0;
    }
  }

  async calculateComplexity() {
    if (!this.options.trackComplexity) return;

    console.log('Calculating code complexity...');

    Object.entries(this.coverageData.files).forEach(([filePath, fileData]) => {
      const complexity = this.analyzeFileComplexity(fileData.fullPath);
      this.coverageData.complexity[filePath] = complexity;
      fileData.complexity = complexity.total;
    });
  }

  analyzeFileComplexity(filePath) {
    try {
      const content = readFileSync(filePath, 'utf8');
      const lines = content.split('\n');

      let complexity = {
        total: 0,
        functions: 0,
        loops: 0,
        conditionals: 0,
        nesting: 0,
        maxNesting: 0,
        currentNesting: 0
      };

      lines.forEach((line, index) => {
        const trimmed = line.trim();

        if (trimmed.startsWith('function') || trimmed.includes('=>')) {
          complexity.functions++;
          complexity.total++;
        }

        if (trimmed.includes('for') || trimmed.includes('while')) {
          complexity.loops++;
          complexity.total++;
          complexity.currentNesting++;
          complexity.maxNesting = Math.max(complexity.maxNesting, complexity.currentNesting);
        }

        if (trimmed.includes('if') || trimmed.includes('else if') || trimmed.includes('switch')) {
          complexity.conditionals++;
          complexity.total++;
          complexity.currentNesting++;
          complexity.maxNesting = Math.max(complexity.maxNesting, complexity.currentNesting);
        }

        if (trimmed.includes('}') || trimmed.includes('else')) {
          complexity.currentNesting = Math.max(0, complexity.currentNesting - 1);
        }
      });

      complexity.nesting = complexity.maxNesting;

      return complexity;
    } catch (error) {
      return { total: 0, functions: 0, loops: 0, conditionals: 0, nesting: 0, maxNesting: 0 };
    }
  }

  buildDependencyGraph() {
    if (!this.options.trackDependencies) return;

    console.log('Building dependency graph...');

    const sourceFiles = this.findSourceFiles();

    sourceFiles.forEach(file => {
      const dependencies = this.analyzeDependencies(file);
      this.dependencyGraph.set(this.getRelativePath(file), dependencies);
    });
  }

  analyzeDependencies(filePath) {
    try {
      const content = readFileSync(filePath, 'utf8');
      const dependencies = [];

      const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
      const requireRegex = /require\(['"]([^'"]+)['"]\)/g;

      let match;
      while ((match = importRegex.exec(content)) !== null) {
        dependencies.push(match[1]);
      }

      while ((match = requireRegex.exec(content)) !== null) {
        dependencies.push(match[1]);
      }

      return dependencies;
    } catch (error) {
      return [];
    }
  }

  async analyzeDependencies() {
    if (!this.options.trackDependencies) return;

    Object.entries(this.coverageData.files).forEach(([filePath, fileData]) => {
      const dependencies = this.dependencyGraph.get(filePath) || [];
      fileData.dependencies = dependencies;

      this.coverageData.dependencies[filePath] = {
        direct: dependencies,
        indirect: this.findIndirectDependencies(filePath),
        coverage: this.calculateDependencyCoverage(filePath)
      };
    });
  }

  findIndirectDependencies(filePath) {
    const dependencies = new Set();
    const visited = new Set();

    const traverse = (currentPath) => {
      if (visited.has(currentPath)) return;
      visited.add(currentPath);

      const deps = this.dependencyGraph.get(currentPath) || [];
      deps.forEach(dep => {
        dependencies.add(dep);
        traverse(dep);
      });
    };

    const directDeps = this.dependencyGraph.get(filePath) || [];
    directDeps.forEach(dep => traverse(dep));

    return Array.from(dependencies);
  }

  calculateDependencyCoverage(filePath) {
    const dependencies = this.dependencyGraph.get(filePath) || [];

    let covered = 0;
    dependencies.forEach(dep => {
      const depPath = this.resolveDependencyPath(dep, filePath);
      if (depPath && this.coverageData.files[depPath]) {
        const depFile = this.coverageData.files[depPath];
        if (depFile.statements.length > 0 &&
            depFile.statements.every(stmt => stmt.hits > 0)) {
          covered++;
        }
      }
    });

    return {
      total: dependencies.length,
      covered: covered,
      percentage: dependencies.length > 0 ? (covered / dependencies.length) * 100 : 0
    };
  }

  resolveDependencyPath(dependency, fromPath) {
    if (dependency.startsWith('.')) {
      const fromDir = fromPath.substring(0, fromPath.lastIndexOf('/'));
      const resolved = join(fromDir, dependency);
      return resolved.replace(/\.(js|ts)$/, '');
    }
    return dependency;
  }

  generateAnalysis() {
    const analysis = {
      metadata: {
        generatedAt: new Date().toISOString(),
        analyzer: 'WebKit CLI Coverage Analyzer',
        version: '1.0.0',
        options: this.options
      },
      summary: this.generateSummary(),
      files: this.generateFileAnalysis(),
      complexity: this.generateComplexityAnalysis(),
      dependencies: this.generateDependencyAnalysis(),
      thresholds: this.checkThresholds(),
      recommendations: this.generateRecommendations()
    };

    return analysis;
  }

  generateSummary() {
    const summary = this.coverageData.summary;

    return {
      files: {
        total: summary.totalFiles,
        covered: summary.coveredFiles,
        percentage: summary.totalFiles > 0 ? (summary.coveredFiles / summary.totalFiles) * 100 : 0
      },
      statements: {
        total: summary.totalStatements,
        covered: summary.coveredStatements,
        percentage: summary.totalStatements > 0 ? (summary.coveredStatements / summary.totalStatements) * 100 : 0
      },
      branches: {
        total: summary.totalBranches,
        covered: summary.coveredBranches,
        percentage: summary.totalBranches > 0 ? (summary.coveredBranches / summary.totalBranches) * 100 : 0
      },
      functions: {
        total: summary.totalFunctions,
        covered: summary.coveredFunctions,
        percentage: summary.totalFunctions > 0 ? (summary.coveredFunctions / summary.totalFunctions) * 100 : 0
      },
      lines: {
        total: summary.totalLines,
        covered: summary.coveredLines,
        percentage: summary.totalLines > 0 ? (summary.coveredLines / summary.totalLines) * 100 : 0
      }
    };
  }

  generateFileAnalysis() {
    return Object.entries(this.coverageData.files).map(([filePath, fileData]) => ({
      path: filePath,
      statements: {
        total: fileData.statements.length,
        covered: fileData.statements.filter(stmt => stmt.hits > 0).length,
        percentage: fileData.statements.length > 0 ?
          (fileData.statements.filter(stmt => stmt.hits > 0).length / fileData.statements.length) * 100 : 0
      },
      branches: {
        total: fileData.branches.length,
        covered: fileData.branches.filter(branch => branch.hits > 0).length,
        percentage: fileData.branches.length > 0 ?
          (fileData.branches.filter(branch => branch.hits > 0).length / fileData.branches.length) * 100 : 0
      },
      functions: {
        total: fileData.functions.length,
        covered: fileData.functions.filter(func => func.hits > 0).length,
        percentage: fileData.functions.length > 0 ?
          (fileData.functions.filter(func => func.hits > 0).length / fileData.functions.length) * 100 : 0
      },
      complexity: fileData.complexity,
      dependencies: fileData.dependencies.length,
      coverage: this.calculateFileCoverage(fileData)
    }));
  }

  calculateFileCoverage(fileData) {
    const totalMetrics = fileData.statements.length + fileData.branches.length + fileData.functions.length;
    const coveredMetrics = fileData.statements.filter(stmt => stmt.hits > 0).length +
                          fileData.branches.filter(branch => branch.hits > 0).length +
                          fileData.functions.filter(func => func.hits > 0).length;

    return totalMetrics > 0 ? (coveredMetrics / totalMetrics) * 100 : 0;
  }

  generateComplexityAnalysis() {
    if (!this.options.trackComplexity) return null;

    const files = Object.values(this.coverageData.complexity);

    if (files.length === 0) return null;

    const complexities = files.map(f => f.total);
    const maxComplexity = Math.max(...complexities);
    const avgComplexity = complexities.reduce((a, b) => a + b, 0) / complexities.length;

    const highComplexityFiles = Object.entries(this.coverageData.complexity)
      .filter(([_, complexity]) => complexity.total > 10)
      .map(([path, complexity]) => ({ path, complexity: complexity.total }));

    return {
      average: avgComplexity.toFixed(2),
      max: maxComplexity,
      highComplexityFiles,
      distribution: this.getComplexityDistribution(files)
    };
  }

  getComplexityDistribution(files) {
    const distribution = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0
    };

    files.forEach(file => {
      if (file.total <= 5) distribution.low++;
      else if (file.total <= 10) distribution.medium++;
      else if (file.total <= 20) distribution.high++;
      else distribution.critical++;
    });

    return distribution;
  }

  generateDependencyAnalysis() {
    if (!this.options.trackDependencies) return null;

    const dependencyData = Object.values(this.coverageData.dependencies);

    if (dependencyData.length === 0) return null;

    const totalDependencies = dependencyData.reduce((sum, dep) => sum + dep.direct.length, 0);
    const avgDependencies = totalDependencies / dependencyData.length;

    const coverageValues = dependencyData.map(dep => dep.coverage.percentage);
    const avgDependencyCoverage = coverageValues.reduce((a, b) => a + b, 0) / coverageValues.length;

    return {
      averageDependencies: avgDependencies.toFixed(2),
      dependencyCoverage: avgDependencyCoverage.toFixed(2) + '%',
      uncoveredDependencies: dependencyData.filter(dep => dep.coverage.percentage < 100),
      circularDependencies: this.findCircularDependencies()
    };
  }

  findCircularDependencies() {
    const circular = [];
    const visited = new Set();
    const recursionStack = new Set();

    const hasCycle = (filePath) => {
      if (recursionStack.has(filePath)) return true;
      if (visited.has(filePath)) return false;

      visited.add(filePath);
      recursionStack.add(filePath);

      const dependencies = this.dependencyGraph.get(filePath) || [];
      for (const dep of dependencies) {
        if (hasCycle(dep)) {
          circular.push({ from: filePath, to: dep });
          return true;
        }
      }

      recursionStack.delete(filePath);
      return false;
    };

    Object.keys(this.dependencyGraph).forEach(filePath => {
      if (!visited.has(filePath)) {
        hasCycle(filePath);
      }
    });

    return circular;
  }

  checkThresholds() {
    const summary = this.generateSummary();
    const thresholds = this.options.thresholds;

    return {
      statement: {
        current: summary.statements.percentage,
        threshold: thresholds.statement,
        passed: summary.statements.percentage >= thresholds.statement
      },
      branch: {
        current: summary.branches.percentage,
        threshold: thresholds.branch,
        passed: summary.branches.percentage >= thresholds.branch
      },
      function: {
        current: summary.functions.percentage,
        threshold: thresholds.function,
        passed: summary.functions.percentage >= thresholds.function
      },
      line: {
        current: summary.lines.percentage,
        threshold: thresholds.line,
        passed: summary.lines.percentage >= thresholds.line
      }
    };
  }

  generateRecommendations() {
    const recommendations = [];
    const summary = this.generateSummary();
    const thresholds = this.checkThresholds();
    const complexity = this.generateComplexityAnalysis();
    const dependencies = this.generateDependencyAnalysis();

    if (!thresholds.statement.passed) {
      recommendations.push({
        type: 'coverage',
        priority: 'high',
        title: 'Statement Coverage Below Threshold',
        description: `Statement coverage is ${summary.statements.percentage.toFixed(1)}%, below threshold of ${thresholds.statement.threshold}%.`,
        actionable: true
      });
    }

    if (!thresholds.branch.passed) {
      recommendations.push({
        type: 'coverage',
        priority: 'high',
        title: 'Branch Coverage Below Threshold',
        description: `Branch coverage is ${summary.branches.percentage.toFixed(1)}%, below threshold of ${thresholds.branch.threshold}%.`,
        actionable: true
      });
    }

    if (complexity && complexity.highComplexityFiles.length > 0) {
      recommendations.push({
        type: 'complexity',
        priority: 'medium',
        title: 'High Complexity Files Detected',
        description: `${complexity.highComplexityFiles.length} files have complexity > 10. Consider refactoring.`,
        actionable: true,
        files: complexity.highComplexityFiles.map(f => f.path)
      });
    }

    if (dependencies && dependencies.uncoveredDependencies.length > 0) {
      recommendations.push({
        type: 'coverage',
        priority: 'medium',
        title: 'Uncovered Dependencies',
        description: `${dependencies.uncoveredDependencies.length} dependencies have incomplete test coverage.`,
        actionable: true
      });
    }

    if (dependencies && dependencies.circularDependencies.length > 0) {
      recommendations.push({
        type: 'architecture',
        priority: 'high',
        title: 'Circular Dependencies Detected',
        description: `${dependencies.circularDependencies.length} circular dependencies found. These should be refactored.`,
        actionable: true,
        dependencies: dependencies.circularDependencies
      });
    }

    return recommendations;
  }

  async generateReports(analysis) {
    const timestamp = Date.now();

    const jsonReport = join(this.options.outputDir, `coverage-analysis-${timestamp}.json`);
    writeFileSync(jsonReport, JSON.stringify(analysis, null, 2));

    const htmlReport = this.generateHtmlReport(analysis, timestamp);
    const htmlPath = join(this.options.outputDir, `coverage-report-${timestamp}.html`);
    writeFileSync(htmlPath, htmlReport);

    const lcovReport = this.generateLcovReport(analysis);
    const lcovPath = join(this.options.outputDir, `coverage-${timestamp}.lcov`);
    writeFileSync(lcovPath, lcovReport);

    console.log(`Generated coverage reports:`);
    console.log(`  JSON: ${jsonReport}`);
    console.log(`  HTML: ${htmlPath}`);
    console.log(`  LCOV: ${lcovPath}`);
  }

  generateHtmlReport(analysis, timestamp) {
    const summary = analysis.summary;
    const thresholds = analysis.thresholds;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Coverage Analysis Report - WebKit CLI</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
        .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .metric { background: #f8f9fa; padding: 15px; border-radius: 6px; text-align: center; }
        .metric-value { font-size: 2em; font-weight: bold; margin-bottom: 5px; }
        .metric-label { color: #666; font-size: 0.9em; }
        .passed { color: #28a745; }
        .failed { color: #dc3545; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
        .file-row { display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee; }
        .file-name { font-weight: 500; }
        .coverage-bar { width: 200px; height: 20px; background: #e9ecef; border-radius: 10px; overflow: hidden; }
        .coverage-fill { height: 100%; background: #28a745; transition: width 0.3s ease; }
        .recommendation { background: #d1ecf1; color: #0c5460; padding: 15px; border-radius: 4px; margin-bottom: 10px; border-left: 4px solid #17a2b8; }
        .high { border-left-color: #dc3545; }
        .medium { border-left-color: #ffc107; }
        .low { border-left-color: #28a745; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>WebKit CLI Coverage Analysis Report</h1>
            <p>Generated on ${new Date(timestamp).toLocaleString()}</p>
        </div>

        <div class="summary">
            <div class="metric">
                <div class="metric-value ${thresholds.statement.passed ? 'passed' : 'failed'}">${summary.statements.percentage.toFixed(1)}%</div>
                <div class="metric-label">Statement Coverage</div>
                <small>Threshold: ${thresholds.statement.threshold}%</small>
            </div>
            <div class="metric">
                <div class="metric-value ${thresholds.branch.passed ? 'passed' : 'failed'}">${summary.branches.percentage.toFixed(1)}%</div>
                <div class="metric-label">Branch Coverage</div>
                <small>Threshold: ${thresholds.branch.threshold}%</small>
            </div>
            <div class="metric">
                <div class="metric-value ${thresholds.function.passed ? 'passed' : 'failed'}">${summary.functions.percentage.toFixed(1)}%</div>
                <div class="metric-label">Function Coverage</div>
                <small>Threshold: ${thresholds.function.threshold}%</small>
            </div>
            <div class="metric">
                <div class="metric-value ${thresholds.line.passed ? 'passed' : 'failed'}">${summary.lines.percentage.toFixed(1)}%</div>
                <div class="metric-label">Line Coverage</div>
                <small>Threshold: ${thresholds.line.threshold}%</small>
            </div>
        </div>

        ${analysis.files.length ? `
        <div class="section">
            <h2>File Coverage</h2>
            ${analysis.files.map(file => `
                <div class="file-row">
                    <div class="file-name">${file.path}</div>
                    <div class="coverage-bar">
                        <div class="coverage-fill" style="width: ${file.coverage}%"></div>
                    </div>
                    <div>${file.coverage.toFixed(1)}%</div>
                </div>
            `).join('')}
        </div>
        ` : ''}

        ${analysis.recommendations.length ? `
        <div class="section">
            <h2>Recommendations (${analysis.recommendations.length})</h2>
            ${analysis.recommendations.map(rec => `
                <div class="recommendation ${rec.priority}">
                    <h3>${rec.title} (${rec.priority} priority)</h3>
                    <p>${rec.description}</p>
                    ${rec.actionable ? '<p><em>💡 This recommendation can be acted upon.</em></p>' : ''}
                </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>`;
  }

  generateLcovReport(analysis) {
    let lcov = '';

    analysis.files.forEach(file => {
      lcov += `SF:${file.path}\n`;

      file.statements.forEach((stmt, index) => {
        lcov += `DA:${index + 1},${stmt.hits}\n`;
      });

      lcov += `LF:${file.statements.length}\n`;
      lcov += `LH:${file.statements.filter(stmt => stmt.hits > 0).length}\n`;
      lcov += `BRF:${file.branches.length}\n`;
      lcov += `BRH:${file.branches.filter(branch => branch.hits > 0).length}\n`;
      lcov += `FNF:${file.functions.length}\n`;
      lcov += `FNH:${file.functions.filter(func => func.hits > 0).length}\n`;
      lcov += `end_of_record\n`;
    });

    return lcov;
  }

  getCoverageData() {
    return this.coverageData;
  }

  getFileCoverage(filePath) {
    const relativePath = this.getRelativePath(filePath);
    return this.coverageData.files[relativePath] || null;
  }

  getUncoveredFiles() {
    return Object.entries(this.coverageData.files)
      .filter(([_, fileData]) => fileData.statements.length === 0)
      .map(([path, _]) => path);
  }

  getLowCoverageFiles(threshold = 50) {
    return Object.entries(this.coverageData.files)
      .filter(([_, fileData]) => {
        const coverage = this.calculateFileCoverage(fileData);
        return coverage < threshold && fileData.statements.length > 0;
      })
      .map(([path, fileData]) => ({
        path,
        coverage: this.calculateFileCoverage(fileData),
        statements: fileData.statements.length,
        covered: fileData.statements.filter(stmt => stmt.hits > 0).length
      }));
  }

  clear() {
    this.coverageData = {
      files: {},
      summary: {
        totalFiles: 0,
        coveredFiles: 0,
        totalStatements: 0,
        coveredStatements: 0,
        totalBranches: 0,
        coveredBranches: 0,
        totalFunctions: 0,
        coveredFunctions: 0,
        totalLines: 0,
        coveredLines: 0
      },
      complexity: {},
      dependencies: {},
      trends: []
    };
    this.instrumentedFiles.clear();
    this.complexityCache.clear();
    this.dependencyGraph.clear();
  }
}