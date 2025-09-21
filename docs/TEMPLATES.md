# WebKit CLI Templates

## Available Templates

### Base Template
Standard website template with essential features.

**Features:**
- Responsive layout
- Navigation system
- Basic styling
- Development setup

**Usage:**
```bash
webkit init my-project --template base
```

### Blog Template
Complete blog template with content management.

**Features:**
- Blog post management
- Category system
- RSS feeds
- SEO optimization
- Comment system

**Usage:**
```bash
webkit init my-blog --template blog
```

### Portfolio Template
Professional portfolio template for showcasing work.

**Features:**
- Project showcase
- Skill sections
- Contact forms
- Image galleries
- Resume integration

**Usage:**
```bash
webkit init my-portfolio --template portfolio
```

### Business Template
Business website template with corporate features.

**Features:**
- Service pages
- Team sections
- Testimonials
- Contact forms
- Business integrations

**Usage:**
```bash
webkit init my-business --template business
```

## Template Management

### List Available Templates
```bash
webkit template list
```

### Get Template Information
```bash
webkit template info [template-name]
```

### Use Template with Project Initialization
```bash
webkit init [project-name] --template [template-name]
```

## Template Customization

### After Project Creation
Templates can be customized after project creation:

1. **Configuration**: Modify `webkit.config.json`
2. **Styling**: Edit `tailwind.config.js`
3. **Components**: Add/remove components as needed
4. **Modules**: Install additional modules

### Theme Integration
Templates work with themes:

```bash
# Set theme after template creation
webkit theme set [theme-name]
```

## Template Structure

All templates follow the standard WebKit project structure:

```
project/
├── src/
│   ├── components/     # Template-specific components
│   ├── routes/        # Template routes
│   └── lib/          # Template utilities
├── static/           # Static assets
├── webkit.config.json # Template configuration
└── package.json      # Dependencies
```

## Creating Custom Templates

You can create custom templates by:

1. **Create Base Project**: Start with any existing template
2. **Customize**: Modify components, styling, and configuration
3. **Test**: Ensure all features work correctly
4. **Package**: Create a template package
5. **Register**: Add to WebKit template registry

## Template Best Practices

- **Start Simple**: Begin with base template and add features
- **Test Thoroughly**: Ensure all template features work
- **Document Changes**: Keep track of customizations
- **Update Regularly**: Keep templates updated with WebKit changes
- **Backup**: Create backups before major template changes

## Template Dependencies

Some templates require specific modules:

- **Blog Template**: Blog module
- **Portfolio Template**: Portfolio and Contact modules
- **Business Template**: Contact module

These are automatically installed when using the template.

## Troubleshooting

If a template doesn't work properly:

1. Check template installation: `webkit template info [name]`
2. Verify all dependencies are installed
3. Check for conflicting configurations
4. Reinitialize project if necessary

For more help, see the [Troubleshooting](TROUBLESHOOTING.md) guide.