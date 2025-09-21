# Quickstart: WebKit CLI Documentation Setup

## Overview

This guide provides a quick reference for setting up the new WebKit CLI documentation system. It covers removing existing scattered documentation and creating comprehensive documentation in the `/docs` directory.

## Prerequisites

- Node.js 18+ installed
- Webkit CLI repository access
- Write permissions to the codebase
- Git installed (for version control)

## Quick Setup Process

### Step 1: Backup Current State

```bash
# Create a backup branch
git checkout -b docs-cleanup-backup

# Commit current state
git add .
git commit -m "Backup: Documentation cleanup preparation"
```

### Step 2: Remove Scattered Documentation

```bash
# Remove test artifacts
rm test-coverage-summary.md
rm test-coverage-report.md

# Remove performance artifacts
rm performance-summary.md

# Remove validation reports
rm dependency-validation-fix-summary.md

# Remove component README files (examples)
find src/lib/components/ui/*/README.md -delete
```

### Step 3: Create Documentation Directory Structure

```bash
# Ensure docs directory exists
mkdir -p docs

# Create main documentation files
touch docs/CLI-GUIDE.md
touch docs/PROJECT-STRUCTURE.md
touch docs/COMMANDS.md
touch docs/QUICKSTART.md
touch docs/MODULES.md
touch docs/TEMPLATES.md
touch docs/CONFIGURATION.md
touch docs/TROUBLESHOOTING.md
touch docs/ADVANCED.md
```

### Step 4: Generate CLI Command Documentation

```bash
# Extract command information from CLI source
webkit --help > docs/command-help.txt
webkit init --help >> docs/command-help.txt
webkit build --help >> docs/command-help.txt
```

### Step 5: Create Index File

```bash
# Create main documentation index
cat > docs/README.md << 'EOF'
# WebKit CLI Documentation

## Getting Started

- [CLI Guide](CLI-GUIDE.md) - Complete CLI usage guide
- [Quickstart](QUICKSTART.md) - Fast path to building websites
- [Project Structure](PROJECT-STRUCTURE.md) - Understanding the codebase

## Reference

- [Commands](COMMANDS.md) - Complete command reference
- [Modules](MODULES.md) - Available modules and installation
- [Templates](TEMPLATES.md) - Project templates
- [Configuration](CONFIGURATION.md) - Configuration options

## Support

- [Troubleshooting](TROUBLESHOOTING.md) - Common issues and solutions
- [Advanced Topics](ADVANCED.md) - Advanced usage patterns

---

*Last updated: $(date)*
EOF
```

## Manual Documentation Content

### CLI Guide (docs/CLI-GUIDE.md)
```markdown
# WebKit CLI Guide

## Installation
```bash
npm install -g @webkit/cli
```

## Basic Usage
```bash
# Initialize a new project
webkit init my-website

# Start development server
webkit dev

# Build for production
webkit build
```

## Common Commands
- `webkit init` - Create new project
- `webkit add component` - Add components
- `webkit add module` - Install modules
- `webkit build` - Build project
```

### Project Structure (docs/PROJECT-STRUCTURE.md)
```markdown
# WebKit CLI Project Structure

## Root Directory
```
my-website/
├── src/
│   ├── components/     # UI components
│   ├── routes/        # Page routes
│   └── lib/          # Utilities
├── static/           # Static assets
├── tests/            # Test files
└── docs/             # Documentation
```

## Key Files
- `webkit.config.json` - Project configuration
- `package.json` - Dependencies and scripts
- `tailwind.config.js` - Styling configuration
```

### Commands Reference (docs/COMMANDS.md)
```markdown
# WebKit CLI Commands

## init
Initialize a new WebKit project.

**Usage:**
```bash
webkit init [project-name] [options]
```

**Options:**
- `-t, --template <template>` - Project template
- `--theme <theme>` - Color theme
- `--package-manager <manager>` - Package manager

**Example:**
```bash
webkit init my-blog --template blog --theme dark
```

## build
Build the application for production.

**Usage:**
```bash
webkit build [options]
```

**Options:**
- `--optimize` - Optimize build
- `--analyze` - Analyze bundle size
```

### Quickstart Tutorial (docs/QUICKSTART.md)
```markdown
# WebKit CLI Quickstart

## 1. Create Your First Website

```bash
# Initialize a new project
webkit init my-awesome-website

# Navigate to project
cd my-awesome-website

# Start development server
webkit dev
```

## 2. Add Blog Module

```bash
# Install blog module
webkit add module blog

# Configure blog settings
webkit config blog.title "My Awesome Blog"
webkit config blog.author "Your Name"
```

## 3. Add Components

```bash
# Add navigation component
webkit add component navigation

# Add footer component
webkit add component footer
```

## 4. Build and Deploy

```bash
# Build for production
webkit build --optimize

# Preview build
webkit preview
```
```

### Modules Guide (docs/MODULES.md)
```markdown
# WebKit CLI Modules

## Available Modules

### Blog Module
Add blogging functionality to your website.

**Installation:**
```bash
webkit add module blog
```

**Features:**
- Post creation and management
- Category organization
- RSS feed generation
- SEO optimization

**Configuration:**
```bash
webkit config blog.title "My Blog"
webkit config blog.postsPerPage 10
```

### Portfolio Module
Showcase your work with portfolio features.

**Installation:**
```bash
webkit add module portfolio
```

**Features:**
- Project showcase
- Skill categorization
- Contact forms
- Image galleries
```

## Verification Steps

### 1. Test Documentation Links
```bash
# Check for broken links
find docs/ -name "*.md" -exec grep -l "\[.*\]" {} \;

# Verify all markdown files are valid
find docs/ -name "*.md" -exec markdownlint {} \;
```

### 2. Test CLI Commands
```bash
# Verify all documented commands work
webkit --help
webkit init --help
webkit build --help
webkit add component --help
webkit add module --help
```

### 3. Validate Project Structure
```bash
# Ensure docs directory has required files
ls -la docs/

# Check file sizes are reasonable
find docs/ -name "*.md" -exec wc -l {} \;
```

## Troubleshooting

### Common Issues

**Missing Documentation Files**
```bash
# If files are missing, recreate them
touch docs/CLI-GUIDE.md
touch docs/PROJECT-STRUCTURE.md
# ... etc
```

**Command Help Not Working**
```bash
# Reinstall CLI locally
npm install

# Check CLI installation
which webkit
```

**Links Not Working**
```bash
# Verify link syntax
grep -r "\[.*\]" docs/

# Fix broken references
# Update any broken links found
```

## Success Criteria

After completing this quickstart:

- [ ] All scattered documentation files removed
- [ ] New documentation structure created in `/docs/`
- [ ] All CLI commands documented with examples
- [ ] Quickstart guide covers website creation
- [ ] Module installation guide is complete
- [ ] All links and references are working
- [ ] Documentation is easily navigable

## Next Steps

1. **Review Documentation**: Read through all created documentation
2. **Test Examples**: Try all command examples in documentation
3. **Get Feedback**: Share with team members for review
4. **Iterate**: Update based on feedback and testing

---

**Quickstart Complete**: Ready for comprehensive documentation creation!