import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { BaseTemplateConfig } from './types.js'

export class BaseTemplateGenerator {
	constructor(private config: BaseTemplateConfig) {}

	/**
	 * Generate a complete base website structure
	 */
	async generateWebsite(projectName: string, options: {
		path?: string
		includeModules?: string[]
		theme?: 'light' | 'dark' | 'auto'
		styling?: 'tailwind' | 'bootstrap' | 'css'
	} = {}): Promise<{ success: boolean; message: string; projectPath: string }> {
		const projectPath = options.path || join(process.cwd(), projectName)
		const includeModules = options.includeModules || ['blog', 'services', 'faq']
		const styling = options.styling || 'tailwind'

		try {
			// Create project directory
			if (!existsSync(projectPath)) {
				mkdirSync(projectPath, { recursive: true })
			}

			// Generate package.json
			await this.generatePackageJson(projectPath, projectName, styling)

			// Generate Tailwind configuration (if using Tailwind)
			if (styling === 'tailwind') {
				await this.generateTailwindConfig(projectPath)
			}

			// Generate project structure
			await this.generateProjectStructure(projectPath, includeModules)

			// Generate CSS files
			await this.generateCSSFiles(projectPath, styling, options.theme || 'light')

			// Generate HTML structure
			await this.generateHTMLStructure(projectPath, includeModules)

			// Generate JavaScript files
			await this.generateJavaScriptFiles(projectPath, includeModules)

			// Generate assets
			await this.generateAssets(projectPath)

			// Generate configuration files
			await this.generateConfigFiles(projectPath)

			return {
				success: true,
				message: `Base website "${projectName}" generated successfully`,
				projectPath
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate base website: ${error}`,
				projectPath
			}
		}
	}

	/**
	 * Generate package.json
	 */
	private async generatePackageJson(projectPath: string, projectName: string, styling: string) {
		const dependencies: any = {
			'live-server': '^1.2.2'
		}

		if (styling === 'tailwind') {
			dependencies.tailwindcss = '^3.3.0'
			dependencies.daisyui = '^4.4.19'
			dependencies.autoprefixer = '^10.4.16'
			dependencies.postcss = '^8.4.32'
		}

		const devDependencies: any = {}

		if (styling === 'tailwind') {
			devDependencies['@tailwindcss/typography'] = '^0.5.10'
		}

		const packageJson = {
			name: projectName,
			version: "0.0.1",
			private: true,
			description: "A beautiful website built with the WebKit CLI",
			scripts: {
				dev: "live-server --port=3000 --host=localhost",
				build: styling === 'tailwind' ? "tailwindcss -i ./src/css/input.css -o ./dist/css/output.css --minify" : "echo 'No build step needed'",
				watch: styling === 'tailwind' ? "tailwindcss -i ./src/css/input.css -o ./dist/css/output.css --watch" : "echo 'No build step needed'",
				start: "npm run dev"
			},
			dependencies,
			devDependencies,
			keywords: ["website", "template", "webkit", "cli"],
			author: "",
			license: "MIT"
		}

		writeFileSync(join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2))
	}

	/**
	 * Generate Tailwind configuration
	 */
	private async generateTailwindConfig(projectPath: string) {
		const tailwindConfig = `
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{html,js}",
    "./modules/**/*.html"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [
    require('daisyui'),
    require('@tailwindcss/typography'),
  ],
  daisyui: {
    themes: ['light', 'dark'],
    darkTheme: 'dark',
  },
}
`

		writeFileSync(join(projectPath, 'tailwind.config.js'), tailwindConfig.trim())

		// Generate PostCSS config
		const postcssConfig = `
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`

		writeFileSync(join(projectPath, 'postcss.config.js'), postcssConfig.trim())
	}

	/**
	 * Generate project structure
	 */
	private async generateProjectStructure(projectPath: string, includeModules: string[]) {
		const directories = [
			'src',
			'src/css',
			'src/js',
			'src/modules',
			'dist',
			'dist/css',
			'dist/js',
			'dist/images',
			'assets',
			'assets/images',
			'assets/fonts',
			'config'
		]

		directories.forEach(dir => {
			const dirPath = join(projectPath, dir)
			if (!existsSync(dirPath)) {
				mkdirSync(dirPath, { recursive: true })
			}
		})

		// Create module directories
		includeModules.forEach(module => {
			const moduleDir = join(projectPath, 'src', 'modules', module)
			if (!existsSync(moduleDir)) {
				mkdirSync(moduleDir, { recursive: true })
			}
		})
	}

	/**
	 * Generate CSS files
	 */
	private async generateCSSFiles(projectPath: string, styling: string, theme: string) {
		if (styling === 'tailwind') {
			// Generate input CSS for Tailwind
			const inputCss = `
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* Custom base styles */
@layer base {
  * {
    @apply border-border;
  }

  html {
    @apply scroll-smooth;
  }

  body {
    @apply bg-background text-foreground font-sans antialiased;
    min-height: 100vh;
  }
}

/* Custom component styles */
@layer components {
  .btn-primary {
    @apply bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-2 focus:ring-primary focus:ring-offset-2;
  }

  .btn-secondary {
    @apply bg-secondary text-secondary-foreground hover:bg-secondary/90 focus:ring-2 focus:ring-secondary focus:ring-offset-2;
  }

  .card-hover {
    @apply transition-all duration-300 hover:shadow-lg hover:-translate-y-1;
  }

  .text-gradient {
    @apply bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent;
  }

  .section-padding {
    @apply py-16 lg:py-24;
  }

  .container-max {
    @apply max-w-7xl mx-auto px-4 sm:px-6 lg:px-8;
  }
}

/* Custom utility styles */
@layer utilities {
  .text-balance {
    text-wrap: balance;
  }

  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }

  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
}

/* Theme-specific styles */
${theme === 'dark' ? `
@layer utilities {
  .dark {
    color-scheme: dark;
  }
}
` : ''}

/* Print styles */
@media print {
  .no-print {
    display: none !important;
  }
}
`

			writeFileSync(join(projectPath, 'src', 'css', 'input.css'), inputCss.trim())

			// Generate custom CSS
			const customCss = `
/* Custom CSS for additional styling */

/* Hero section animations */
.hero-animate {
  animation: slideUp 0.8s ease-out;
}

/* Smooth transitions */
.transition-smooth {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Custom scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Loading states */
.loading-shimmer {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

/* Responsive text sizes */
@media (max-width: 640px) {
  .responsive-text {
    font-size: 1.125rem;
    line-height: 1.5;
  }
}

/* Focus styles for accessibility */
.focus-visible:focus {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

/* Print optimization */
@media print {
  body {
    font-size: 12pt;
    line-height: 1.4;
  }

  .no-print {
    display: none !important;
  }

  a[href^="http"]:after {
    content: " (" attr(href) ")";
    font-size: 90%;
  }
}
`

			writeFileSync(join(projectPath, 'src', 'css', 'custom.css'), customCss.trim())
		} else {
			// Generate plain CSS
			const plainCss = `
/* Base CSS */

/* Import Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

/* CSS Variables */
:root {
  --primary-color: #3b82f6;
  --primary-dark: #2563eb;
  --primary-light: #60a5fa;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --border-color: #e5e7eb;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --transition: all 0.3s ease;
}

/* Dark mode */
${theme === 'dark' ? `
@media (prefers-color-scheme: dark) {
  :root {
    --text-primary: #f9fafb;
    --text-secondary: #d1d5db;
    --bg-primary: #111827;
    --bg-secondary: #1f2937;
    --border-color: #374151;
  }
}
` : ''}

/* Base styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: var(--text-primary);
  background-color: var(--bg-primary);
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
  line-height: 1.2;
  margin-bottom: 1rem;
  font-weight: 600;
}

h1 { font-size: 2.5rem; }
h2 { font-size: 2rem; }
h3 { font-size: 1.5rem; }
h4 { font-size: 1.25rem; }
h5 { font-size: 1.125rem; }
h6 { font-size: 1rem; }

p {
  margin-bottom: 1rem;
}

a {
  color: var(--primary-color);
  text-decoration: none;
  transition: var(--transition);
}

a:hover {
  color: var(--primary-dark);
}

/* Layout */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.section {
  padding: 4rem 0;
}

/* Components */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: var(--transition);
  border: none;
  cursor: pointer;
  text-decoration: none;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background-color: var(--primary-dark);
  transform: translateY(-2px);
}

.btn-secondary {
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background-color: var(--border-color);
}

.card {
  background-color: var(--bg-primary);
  border: 1px solid var(--border-color);
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-4px);
}

/* Header */
.header {
  background-color: var(--bg-primary);
  border-bottom: 1px solid var(--border-color);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links {
  display: flex;
  gap: 2rem;
  list-style: none;
}

.nav-links a {
  color: var(--text-primary);
  font-weight: 500;
}

.nav-links a:hover {
  color: var(--primary-color);
}

/* Hero section */
.hero {
  text-align: center;
  padding: 6rem 0;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Features grid */
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 3rem;
}

.feature-card {
  text-align: center;
  padding: 2rem;
}

.feature-icon {
  width: 4rem;
  height: 4rem;
  background-color: var(--primary-color);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: white;
}

/* Footer */
.footer {
  background-color: var(--bg-secondary);
  padding: 3rem 0;
  margin-top: 4rem;
  border-top: 1px solid var(--border-color);
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section h3 {
  margin-bottom: 1rem;
  color: var(--primary-color);
}

.footer-links {
  list-style: none;
}

.footer-links li {
  margin-bottom: 0.5rem;
}

.footer-links a {
  color: var(--text-secondary);
}

.footer-links a:hover {
  color: var(--primary-color);
}

/* Utility classes */
.text-center { text-align: center; }
.text-left { text-align: left; }
.text-right { text-align: right; }

.mb-1 { margin-bottom: 0.25rem; }
.mb-2 { margin-bottom: 0.5rem; }
.mb-3 { margin-bottom: 0.75rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-6 { margin-bottom: 1.5rem; }
.mb-8 { margin-bottom: 2rem; }

.mt-1 { margin-top: 0.25rem; }
.mt-2 { margin-top: 0.5rem; }
.mt-3 { margin-top: 0.75rem; }
.mt-4 { margin-top: 1rem; }
.mt-6 { margin-top: 1.5rem; }
.mt-8 { margin-top: 2rem; }

.p-2 { padding: 0.5rem; }
.p-4 { padding: 1rem; }
.p-6 { padding: 1.5rem; }
.p-8 { padding: 2rem; }

.rounded { border-radius: 0.5rem; }
.rounded-lg { border-radius: 0.75rem; }

.shadow { box-shadow: var(--shadow-sm); }
.shadow-md { box-shadow: var(--shadow-md); }
.shadow-lg { box-shadow: var(--shadow-lg); }

/* Responsive */
@media (max-width: 768px) {
  .nav-links {
    display: none;
  }

  .hero h1 {
    font-size: 2.5rem;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }

  .footer-content {
    grid-template-columns: 1fr;
    text-align: center;
  }
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-out;
}

.animate-slide-up {
  animation: slideUp 0.6s ease-out;
}

/* Print styles */
@media print {
  .no-print {
    display: none !important;
  }

  body {
    font-size: 12pt;
    line-height: 1.4;
  }
}
`

			writeFileSync(join(projectPath, 'src', 'css', 'style.css'), plainCss.trim())
		}
	}

	/**
	 * Generate HTML structure
	 */
	private async generateHTMLStructure(projectPath: string, includeModules: string[]) {
		const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Website - Welcome</title>
    <meta name="description" content="A beautiful website built with the WebKit CLI">
    <meta name="keywords" content="website, template, webkit">

    <!-- Open Graph -->
    <meta property="og:title" content="My Website">
    <meta property="og:description" content="A beautiful website built with the WebKit CLI">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://example.com">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="My Website">
    <meta name="twitter:description" content="A beautiful website built with the WebKit CLI">

    <!-- Favicon -->
    <link rel="icon" href="/assets/images/favicon.ico" type="image/x-icon">
    <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">

    <!-- Preconnect to Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

    <!-- CSS -->
    ${includeModules.some(m => ['blog', 'services', 'faq'].includes(m)) ? `
    <link rel="stylesheet" href="/dist/css/output.css">
    <link rel="stylesheet" href="/src/css/custom.css">
    ` : `
    <link rel="stylesheet" href="/src/css/style.css">
    `}

    <!-- JavaScript -->
    <script src="/src/js/main.js" defer></script>

    <!-- Theme color for mobile browsers -->
    <meta name="theme-color" content="#3b82f6">

    <!-- Web app manifest (optional) -->
    <link rel="manifest" href="/assets/manifest.json">
</head>
<body>
    <!-- Skip to main content for accessibility -->
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <!-- Header -->
    <header class="header no-print">
        <nav class="nav container">
            <div class="logo">
                <a href="/">
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="20" cy="20" r="18" stroke="#3b82f6" stroke-width="2"/>
                        <path d="M20 10V20L28 24" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                    <span>My Website</span>
                </a>
            </div>

            <ul class="nav-links">
                <li><a href="#home">Home</a></li>
                ${includeModules.includes('services') ? '<li><a href="#services">Services</a></li>' : ''}
                ${includeModules.includes('blog') ? '<li><a href="#blog">Blog</a></li>' : ''}
                ${includeModules.includes('faq') ? '<li><a href="#faq">FAQ</a></li>' : ''}
                <li><a href="#contact">Contact</a></li>
            </ul>

            <!-- Mobile menu button -->
            <button class="mobile-menu-btn" aria-label="Toggle mobile menu">
                <span class="hamburger-line"></span>
                <span class="hamburger-line"></span>
                <span class="hamburger-line"></span>
            </button>
        </nav>
    </header>

    <!-- Main Content -->
    <main id="main-content">
        <!-- Hero Section -->
        <section id="home" class="hero">
            <div class="container">
                <h1 class="hero-animate">Welcome to My Website</h1>
                <p class="hero-subtitle animate-slide-up">
                    Professional solutions and services tailored to your needs.
                    We help businesses thrive in the digital world.
                </p>
                <div class="hero-buttons animate-slide-up">
                    <a href="#services" class="btn btn-primary">Get Started</a>
                    <a href="#contact" class="btn btn-secondary">Contact Us</a>
                </div>
            </div>
        </section>

        <!-- Services Section -->
        ${includeModules.includes('services') ? `
        <section id="services" class="section">
            <div class="container">
                <div class="section-header text-center">
                    <h2>Our Services</h2>
                    <p>Professional solutions to help your business grow</p>
                </div>

                <div class="features-grid">
                    <div class="card feature-card card-hover">
                        <div class="feature-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 2L2 7L12 12L22 7L12 2Z"></path>
                                <path d="M2 17L12 22L22 17"></path>
                                <path d="M2 12L12 17L22 12"></path>
                            </svg>
                        </div>
                        <h3>Web Development</h3>
                        <p>Custom websites and web applications built with modern technologies</p>
                    </div>

                    <div class="card feature-card card-hover">
                        <div class="feature-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                            </svg>
                        </div>
                        <h3>UI/UX Design</h3>
                        <p>Beautiful, user-friendly interfaces that provide exceptional experiences</p>
                    </div>

                    <div class="card feature-card card-hover">
                        <div class="feature-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                <polyline points="22 4 12 14.01 9 11.01"></polyline>
                            </svg>
                        </div>
                        <h3>Consulting</h3>
                        <p>Expert advice and guidance to help you make informed technology decisions</p>
                    </div>
                </div>
            </div>
        </section>
        ` : ''}

        <!-- Blog Section -->
        ${includeModules.includes('blog') ? `
        <section id="blog" class="section" style="background-color: var(--bg-secondary);">
            <div class="container">
                <div class="section-header text-center">
                    <h2>Latest Blog Posts</h2>
                    <p>Stay updated with our latest insights and articles</p>
                </div>

                <div class="blog-grid">
                    <article class="card card-hover">
                        <div class="blog-post-image">
                            <img src="/assets/images/blog-1.jpg" alt="Blog post 1" loading="lazy">
                        </div>
                        <div class="blog-post-content">
                            <div class="blog-post-meta">
                                <span class="blog-post-date">March 15, 2024</span>
                                <span class="blog-post-category">Technology</span>
                            </div>
                            <h3>The Future of Web Development</h3>
                            <p>Exploring emerging trends and technologies that are shaping the future of web development...</p>
                            <a href="#" class="btn btn-primary">Read More</a>
                        </div>
                    </article>

                    <article class="card card-hover">
                        <div class="blog-post-image">
                            <img src="/assets/images/blog-2.jpg" alt="Blog post 2" loading="lazy">
                        </div>
                        <div class="blog-post-content">
                            <div class="blog-post-meta">
                                <span class="blog-post-date">March 10, 2024</span>
                                <span class="blog-post-category">Design</span>
                            </div>
                            <h3>UI/UX Best Practices for 2024</h3>
                            <p>Essential design principles and user experience guidelines for modern websites...</p>
                            <a href="#" class="btn btn-primary">Read More</a>
                        </div>
                    </article>

                    <article class="card card-hover">
                        <div class="blog-post-image">
                            <img src="/assets/images/blog-3.jpg" alt="Blog post 3" loading="lazy">
                        </div>
                        <div class="blog-post-content">
                            <div class="blog-post-meta">
                                <span class="blog-post-date">March 5, 2024</span>
                                <span class="blog-post-category">Business</span>
                            </div>
                            <h3>Digital Transformation Strategies</h3>
                            <p>How businesses can leverage technology to drive growth and innovation...</p>
                            <a href="#" class="btn btn-primary">Read More</a>
                        </div>
                    </article>
                </div>
            </div>
        </section>
        ` : ''}

        <!-- FAQ Section -->
        ${includeModules.includes('faq') ? `
        <section id="faq" class="section">
            <div class="container">
                <div class="section-header text-center">
                    <h2>Frequently Asked Questions</h2>
                    <p>Get answers to common questions about our services</p>
                </div>

                <div class="faq-container">
                    <div class="faq-item">
                        <button class="faq-question">
                            <span>What services do you offer?</span>
                            <svg class="faq-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                        <div class="faq-answer">
                            <p>We offer web development, UI/UX design, consulting, and digital transformation services. Our team specializes in creating custom solutions tailored to your specific business needs.</p>
                        </div>
                    </div>

                    <div class="faq-item">
                        <button class="faq-question">
                            <span>How long does a typical project take?</span>
                            <svg class="faq-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                        <div class="faq-answer">
                            <p>Project timelines vary depending on complexity and scope. A simple website might take 2-4 weeks, while a complex web application could take 2-6 months. We'll provide a detailed timeline during our initial consultation.</p>
                        </div>
                    </div>

                    <div class="faq-item">
                        <button class="faq-question">
                            <span>Do you provide ongoing support?</span>
                            <svg class="faq-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                        <div class="faq-answer">
                            <p>Yes, we offer various support and maintenance packages to ensure your website continues to perform optimally after launch. This includes updates, security monitoring, and technical support.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        ` : ''}

        <!-- Contact Section -->
        <section id="contact" class="section" style="background-color: var(--bg-secondary);">
            <div class="container">
                <div class="section-header text-center">
                    <h2>Get In Touch</h2>
                    <p>Ready to start your project? We'd love to hear from you</p>
                </div>

                <div class="contact-container">
                    <div class="contact-info">
                        <h3>Contact Information</h3>
                        <div class="contact-item">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"></path>
                                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"></path>
                            </svg>
                            <span>contact@mywebsite.com</span>
                        </div>
                        <div class="contact-item">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"></path>
                            </svg>
                            <span>+1 (555) 123-4567</span>
                        </div>
                        <div class="contact-item">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
                            </svg>
                            <span>123 Business Street, City, State 12345</span>
                        </div>
                    </div>

                    <form class="contact-form">
                        <div class="form-group">
                            <label for="name">Name *</label>
                            <input type="text" id="name" name="name" required>
                        </div>

                        <div class="form-group">
                            <label for="email">Email *</label>
                            <input type="email" id="email" name="email" required>
                        </div>

                        <div class="form-group">
                            <label for="subject">Subject</label>
                            <input type="text" id="subject" name="subject">
                        </div>

                        <div class="form-group">
                            <label for="message">Message *</label>
                            <textarea id="message" name="message" rows="5" required></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary">Send Message</button>
                    </form>
                </div>
            </div>
        </section>
    </main>

    <!-- Footer -->
    <footer class="footer no-print">
        <div class="container">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>About Us</h3>
                    <p>We are a team of passionate professionals dedicated to creating exceptional digital experiences that drive business growth.</p>
                </div>

                <div class="footer-section">
                    <h3>Quick Links</h3>
                    <ul class="footer-links">
                        <li><a href="#home">Home</a></li>
                        ${includeModules.includes('services') ? '<li><a href="#services">Services</a></li>' : ''}
                        ${includeModules.includes('blog') ? '<li><a href="#blog">Blog</a></li>' : ''}
                        ${includeModules.includes('faq') ? '<li><a href="#faq">FAQ</a></li>' : ''}
                        <li><a href="#contact">Contact</a></li>
                    </ul>
                </div>

                <div class="footer-section">
                    <h3>Services</h3>
                    <ul class="footer-links">
                        <li><a href="#services">Web Development</a></li>
                        <li><a href="#services">UI/UX Design</a></li>
                        <li><a href="#services">Consulting</a></li>
                        <li><a href="#services">Digital Transformation</a></li>
                    </ul>
                </div>

                <div class="footer-section">
                    <h3>Connect</h3>
                    <div class="social-links">
                        <a href="#" aria-label="Twitter">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 006.29 1.85"></path>
                            </svg>
                        </a>
                        <a href="#" aria-label="LinkedIn">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"></path>
                                <circle cx="4" cy="4" r="2"></circle>
                            </svg>
                        </a>
                        <a href="#" aria-label="GitHub">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="footer-bottom">
                <p>&copy; ${new Date().getFullYear()} My Website. All rights reserved.</p>
                <div class="footer-legal">
                    <a href="/privacy">Privacy Policy</a>
                    <a href="/terms">Terms of Service</a>
                </div>
            </div>
        </div>
    </footer>
</body>
</html>
`

		writeFileSync(join(projectPath, 'index.html'), html.trim())
	}

	/**
	 * Generate JavaScript files
	 */
	private async generateJavaScriptFiles(projectPath: string, includeModules: string[]) {
		const mainJs = `
// Main JavaScript file for the website

// Mobile menu functionality
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('mobile-active');
            mobileMenuBtn.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking on a link
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('mobile-active');
            mobileMenuBtn.classList.remove('active');
        });
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// FAQ accordion functionality
document.querySelectorAll('.faq-question').forEach(question => {
    question.addEventListener('click', function() {
        const faqItem = this.parentElement;
        const answer = faqItem.querySelector('.faq-answer');
        const icon = this.querySelector('.faq-icon');

        // Toggle current item
        faqItem.classList.toggle('active');
        answer.style.display = answer.style.display === 'block' ? 'none' : 'block';

        // Rotate icon
        if (icon) {
            icon.style.transform = faqItem.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    });
});

// Contact form handling
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get form data
        const formData = new FormData(this);
        const data = Object.fromEntries(formData);

        // Basic validation
        if (!data.name || !data.email || !data.message) {
            alert('Please fill in all required fields.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
        if (!emailRegex.test(data.email)) {
            alert('Please enter a valid email address.');
            return;
        }

        // Simulate form submission
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            alert('Thank you for your message! We\\'ll get back to you soon.');
            this.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }, 2000);
    });
}

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in');
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.feature-card, .blog-post, .section-header');
    animatedElements.forEach(el => observer.observe(el));
});

// Active navigation highlighting
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});

// Dark mode toggle (optional)
function initThemeToggle() {
    const themeToggle = document.createElement('button');
    themeToggle.className = 'theme-toggle';
    themeToggle.innerHTML = '🌙';
    themeToggle.setAttribute('aria-label', 'Toggle theme');

    const header = document.querySelector('.header .nav');
    if (header) {
        header.appendChild(themeToggle);
    }

    themeToggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-theme');
        this.innerHTML = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    });

    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.innerHTML = '☀️';
    }
}

// Initialize theme toggle if dark mode is supported
if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    initThemeToggle();
}

// Lazy loading images
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', function() {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
        }, 0);
    });
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.message);
    // You could send this to an error tracking service
});

// Export functions for external use
window.websiteUtils = {
    scrollToSection: function(sectionId) {
        const section = document.querySelector(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    },

    showNotification: function(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = \`notification notification-\${type}\`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
};
`

		writeFileSync(join(projectPath, 'src', 'js', 'main.js'), mainJs.trim())

		// Generate additional JavaScript files based on modules
		if (includeModules.includes('blog')) {
			const blogJs = `
// Blog-specific JavaScript

// Blog search functionality
function initBlogSearch() {
    const searchInput = document.getElementById('blog-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', debounce(function(e) {
        const query = e.target.value.toLowerCase();
        const posts = document.querySelectorAll('.blog-post');

        posts.forEach(post => {
            const title = post.querySelector('h3').textContent.toLowerCase();
            const content = post.querySelector('p').textContent.toLowerCase();
            const category = post.querySelector('.blog-post-category').textContent.toLowerCase();

            if (title.includes(query) || content.includes(query) || category.includes(query)) {
                post.style.display = 'block';
            } else {
                post.style.display = 'none';
            }
        });
    }, 300));
}

// Blog category filtering
function initBlogCategories() {
    const categoryButtons = document.querySelectorAll('.blog-category-btn');
    const posts = document.querySelectorAll('.blog-post');

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;

            // Update active button
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Filter posts
            posts.forEach(post => {
                if (category === 'all' || post.dataset.category === category) {
                    post.style.display = 'block';
                } else {
                    post.style.display = 'none';
                }
            });
        });
    });
}

// Blog post reading time
function calculateReadingTime(text) {
    const wordsPerMinute = 200;
    const words = text.split(/\\s+/).length;
    return Math.ceil(words / wordsPerMinute);
}

// Initialize blog features
document.addEventListener('DOMContentLoaded', function() {
    initBlogSearch();
    initBlogCategories();

    // Add reading time to blog posts
    document.querySelectorAll('.blog-post-content').forEach(post => {
        const text = post.textContent;
        const readingTime = calculateReadingTime(text);
        const readingTimeElement = document.createElement('span');
        readingTimeElement.className = 'blog-reading-time';
        readingTimeElement.textContent = \`\${readingTime} min read\`;
        post.appendChild(readingTimeElement);
    });
});

// Debounce utility
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
`

			writeFileSync(join(projectPath, 'src', 'js', 'blog.js'), blogJs.trim())
		}

		if (includeModules.includes('faq')) {
			const faqJs = `
// FAQ-specific JavaScript

// Enhanced FAQ functionality
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close all other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                    otherItem.querySelector('.faq-answer').style.display = 'none';
                    otherItem.querySelector('.faq-icon').style.transform = 'rotate(0deg)';
                }
            });

            // Toggle current item
            item.classList.toggle('active');
            answer.style.display = isActive ? 'none' : 'block';

            // Update icon
            const icon = question.querySelector('.faq-icon');
            icon.style.transform = isActive ? 'rotate(0deg)' : 'rotate(180deg)';
        });
    });
}

// FAQ search
function initFAQSearch() {
    const searchInput = document.getElementById('faq-search');
    if (!searchInput) return;

    searchInput.addEventListener('input', debounce(function(e) {
        const query = e.target.value.toLowerCase();
        const faqItems = document.querySelectorAll('.faq-item');
        const noResults = document.getElementById('faq-no-results');

        let visibleCount = 0;

        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question span').textContent.toLowerCase();
            const answer = item.querySelector('.faq-answer p').textContent.toLowerCase();

            if (question.includes(query) || answer.includes(query)) {
                item.style.display = 'block';
                visibleCount++;
            } else {
                item.style.display = 'none';
            }
        });

        // Show/hide no results message
        if (noResults) {
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }, 300));
}

// FAQ category filtering
function initFAQCategories() {
    const categoryButtons = document.querySelectorAll('.faq-category-btn');
    const faqItems = document.querySelectorAll('.faq-item');

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const category = this.dataset.category;

            // Update active button
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Filter FAQ items
            faqItems.forEach(item => {
                if (category === 'all' || item.dataset.category === category) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// FAQ helpful voting
function initFAQVoting() {
    const helpfulButtons = document.querySelectorAll('.faq-helpful-btn');
    const unhelpfulButtons = document.querySelectorAll('.faq-unhelpful-btn');

    helpfulButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const faqId = this.dataset.faqId;
            // Send vote to server (simulated)
            console.log('Helpful vote for FAQ:', faqId);

            // Update UI
            this.classList.add('voted');
            this.textContent = '✓ Helpful';
            this.disabled = true;
        });
    });

    unhelpfulButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const faqId = this.dataset.faqId;
            // Send vote to server (simulated)
            console.log('Unhelpful vote for FAQ:', faqId);

            // Update UI
            this.classList.add('voted');
            this.textContent = '✓ Not Helpful';
            this.disabled = true;
        });
    });
}

// Initialize FAQ features
document.addEventListener('DOMContentLoaded', function() {
    initFAQ();
    initFAQSearch();
    initFAQCategories();
    initFAQVoting();
});

// Debounce utility
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
`

			writeFileSync(join(projectPath, 'src', 'js', 'faq.js'), faqJs.trim())
		}
	}

	/**
	 * Generate assets
	 */
	private async generateAssets(projectPath: string) {
		// Create favicon
		const faviconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
  <rect width="32" height="32" rx="6" fill="#3b82f6"/>
  <circle cx="16" cy="16" r="8" stroke="white" stroke-width="2"/>
  <path d="M16 10V16L20 18" stroke="white" stroke-width="2" stroke-linecap="round"/>
</svg>
`

		writeFileSync(join(projectPath, 'assets', 'images', 'favicon.svg'), faviconSvg.trim())

		// Create web app manifest
		const manifest = {
			name: "My Website",
			short_name: "MySite",
			description: "A beautiful website built with the WebKit CLI",
			start_url: "/",
			display: "standalone",
			background_color: "#ffffff",
			theme_color: "#3b82f6",
			icons: [
				{
					src: "/assets/images/icon-192.png",
					sizes: "192x192",
					type: "image/png"
				},
				{
					src: "/assets/images/icon-512.png",
					sizes: "512x512",
					type: "image/png"
				}
			]
		}

		writeFileSync(join(projectPath, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 2))

		// Create robots.txt
		const robotsTxt = `
User-agent: *
Allow: /

Sitemap: https://example.com/sitemap.xml
`

		writeFileSync(join(projectPath, 'robots.txt'), robotsTxt.trim())
	}

	/**
	 * Generate configuration files
	 */
	private async generateConfigFiles(projectPath: string) {
		// Generate .gitignore
		const gitignore = `
# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Production
/dist
/build

# Misc
.DS_Store
*.log
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
Thumbs.db
`

		writeFileSync(join(projectPath, '.gitignore'), gitignore.trim())

		// Generate README
		const readme = `
# My Website

A beautiful website built with the WebKit CLI.

## Features

- 🎨 Modern, responsive design
- 📱 Mobile-first approach
- 🌙 Dark mode support
- ♿ Accessible and WCAG compliant
- 🚀 Fast loading and optimized
- 🔍 SEO friendly
- 📧 Contact form
- ${includeModules.join(', ')}

## Getting Started

1. Install dependencies:
\`\`\`bash
npm install
\`\`\`

2. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

3. Open your browser to \`http://localhost:3000\`

## Building for Production

\`\`\`bash
npm run build
\`\`\`

## Customization

This template is fully customizable. You can:

- Modify colors and fonts in the CSS files
- Add or remove sections in the HTML
- Customize the JavaScript functionality
- Add your own content and branding

## Support

For support, please contact us at contact@mywebsite.com.

## License

MIT License - see LICENSE file for details.
`

		writeFileSync(join(projectPath, 'README.md'), readme.trim())
	}
}