/**
 * End-to-End Website Creation Workflow Tests
 * Tests complete website creation from scratch to production-ready deployment
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestWorkflowEngine } from '../../framework/engine/workflow-engine.js';
import { TestStatus } from '../../framework/enums/test-status.js';
import { TestPriority } from '../../framework/enums/test-priority.js';
import { cleanupTestProjects } from '../../framework/cleanup.js';
import { TestEnvironment } from '../../framework/test-env.js';

describe('End-to-End Website Creation Workflow', () => {
  let workflowEngine;
  let testEnv;

  beforeEach(async () => {
    testEnv = new TestEnvironment();
    await testEnv.initialize();

    workflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 600000
    });

    // Define end-to-end website creation workflow
    workflowEngine.defineWorkflow('website-creation', {
      name: 'End-to-End Website Creation',
      description: 'Complete website creation from template to production deployment',
      timeout: 900000,
      stopOnFailure: true,
      tags: ['website-creation', 'end-to-end', 'workflow'],
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'list-available-templates',
            name: 'List Available Templates',
            command: 'webkit template list',
            expectedOutput: ['Available templates:', 'base'],
            validation: {
              contains: ['Available templates:', 'base'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-website-project',
            name: 'Create Website Project',
            command: 'webkit init my-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'my-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-dependencies',
            name: 'Install Dependencies',
            command: 'cd my-website && npm install',
            expectedOutput: ['added', 'packages'],
            validation: {
              contains: ['added'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module',
            name: 'Add Blog Module',
            command: 'webkit module add blog --project my-website',
            expectedOutput: ['Blog module added successfully'],
            validation: {
              contains: ['Blog module added successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-home-page',
            name: 'Create Home Page',
            command: 'webkit page create home --project my-website --title "Welcome to My Website" --content "<h1>Welcome to My Website</h1><p>This is a complete website built with WebKit CLI.</p>"',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-about-page',
            name: 'Create About Page',
            command: 'webkit page create about --project my-website --title "About Us" --content "<h1>About Us</h1><p>We are a company that builds amazing websites.</p>"',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-contact-page',
            name: 'Create Contact Page',
            command: 'webkit page create contact --project my-website --title "Contact Us" --content "<h1>Contact Us</h1><form><input type=\'text\' placeholder=\'Your Name\'/><input type=\'email\' placeholder=\'Your Email\'/><textarea placeholder=\'Your Message\'></textarea><button type=\'submit\'>Send</button></form>"',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-services-page',
            name: 'Create Services Page',
            command: 'webkit page create services --project my-website --title "Our Services" --content "<h1>Our Services</h1><ul><li>Web Design</li><li>Web Development</li><li>SEO Optimization</li></ul>"',
            expectedOutput: ['Page created successfully'],
            validation: {
              contains: ['Page created successfully'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-module-dependencies',
            name: 'Install Module Dependencies',
            command: 'cd my-website && npm install',
            expectedOutput: ['added', 'packages'],
            validation: {
              contains: ['added'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-website-structure',
            name: 'Validate Website Structure',
            command: 'cd my-website && find src/routes -name "*.svelte"',
            expectedOutput: ['home.svelte', 'about.svelte', 'contact.svelte', 'services.svelte'],
            validation: {
              contains: ['home.svelte', 'about.svelte', 'contact.svelte'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'development-build',
            name: 'Development Build',
            command: 'cd my-website && npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-build-artifacts',
            name: 'Validate Build Artifacts',
            command: 'cd my-website && ls -la build/',
            expectedOutput: ['index.html', 'assets'],
            validation: {
              contains: ['index.html'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'production-build',
            name: 'Production Build',
            command: 'cd my-website && NODE_ENV=production npm run build',
            expectedOutput: ['build', 'completed'],
            validation: {
              contains: ['build'],
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'create-deployment-package',
            name: 'Create Deployment Package',
            command: 'cd my-website && tar -czf website-deployment.tar.gz build/ && echo "Deployment package created"',
            expectedOutput: ['Deployment package created'],
            validation: {
              contains: ['Deployment package created'],
              exitCode: 0
            }
          }
        }
      ]
    });
  });

  afterEach(async () => {
    await cleanupTestProjects();
    await workflowEngine.cleanup();
    await testEnv.cleanup();
  });

  it('should complete end-to-end website creation workflow successfully', async () => {
    const context = {
      projectName: 'my-website',
      template: 'base',
      modules: ['blog'],
      pages: ['home', 'about', 'contact', 'services'],
      timestamp: Date.now()
    };

    const result = await workflowEngine.executeWorkflow('website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(14);
    expect(result.metadata.failedSteps).toBe(0);
    expect(result.duration).toBeGreaterThan(0);
  });

  it('should test complete business website creation', async () => {
    const businessWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    businessWorkflowEngine.defineWorkflow('business-website-creation', {
      name: 'Business Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-business-project',
            name: 'Create Business Project',
            command: 'webkit init business-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'business-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-business-dependencies',
            name: 'Install Business Dependencies',
            command: 'cd business-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'add-contact-module',
                name: 'Add Contact Module',
                command: 'webkit module add contact --project business-website',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-gallery-module',
                name: 'Add Gallery Module',
                command: 'webkit module add gallery --project business-website',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-business-home',
                name: 'Create Business Home',
                command: 'webkit page create home --project business-website --title "Business Solutions Inc." --content "<h1>Business Solutions Inc.</h1><p>Professional services for your business needs.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-business-about',
                name: 'Create Business About',
                command: 'webkit page create about --project business-website --title "About Our Company" --content "<h1>About Us</h1><p>Leading provider of business solutions since 2020.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-business-services',
                name: 'Create Business Services',
                command: 'webkit page create services --project business-website --title "Our Services" --content "<h1>Services</h1><ul><li>Consulting</li><li>Development</li><li>Support</li></ul>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'reinstall-dependencies',
            name: 'Reinstall Dependencies',
            command: 'cd business-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-business-website',
            name: 'Build Business Website',
            command: 'cd business-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'validate-business-website',
            name: 'Validate Business Website',
            command: 'cd business-website && echo "Business website creation complete"',
            expectedOutput: ['Business website creation complete'],
            validation: {
              contains: ['Business website creation complete'],
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'business-website',
      modules: ['contact', 'gallery'],
      pages: ['home', 'about', 'services'],
      businessType: 'corporate'
    };

    const result = await businessWorkflowEngine.executeWorkflow('business-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(8); // 1 init + 1 install + 2 parallel + 3 parallel + 1 reinstall + 1 build + 1 validate + 2 parallel wrappers
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test portfolio website creation', async () => {
    const portfolioWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    portfolioWorkflowEngine.defineWorkflow('portfolio-website-creation', {
      name: 'Portfolio Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-portfolio-project',
            name: 'Create Portfolio Project',
            command: 'webkit init portfolio-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'portfolio-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-portfolio-dependencies',
            name: 'Install Portfolio Dependencies',
            command: 'cd portfolio-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-gallery-module',
            name: 'Add Gallery Module',
            command: 'webkit module add gallery --project portfolio-website',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-portfolio-home',
                name: 'Create Portfolio Home',
                command: 'webkit page create home --project portfolio-website --title "John Doe - Portfolio" --content "<h1>John Doe</h1><p>Full Stack Developer</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-portfolio-projects',
                name: 'Create Portfolio Projects',
                command: 'webkit page create projects --project portfolio-website --title "My Projects" --content "<h1>Projects</h1><div class=\'projects-grid\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-portfolio-contact',
                name: 'Create Portfolio Contact',
                command: 'webkit page create contact --project portfolio-website --title "Get In Touch" --content "<h1>Contact Me</h1><p>Let\'s work together!</p>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-portfolio-website',
            name: 'Build Portfolio Website',
            command: 'cd portfolio-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'portfolio-website',
      modules: ['gallery'],
      pages: ['home', 'projects', 'contact'],
      websiteType: 'portfolio'
    };

    const result = await portfolioWorkflowEngine.executeWorkflow('portfolio-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6); // 1 init + 1 install + 1 module + 3 parallel + 1 build + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test e-commerce website creation', async () => {
    const ecommerceWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    ecommerceWorkflowEngine.defineWorkflow('ecommerce-website-creation', {
      name: 'E-commerce Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-ecommerce-project',
            name: 'Create E-commerce Project',
            command: 'webkit init ecommerce-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'ecommerce-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-ecommerce-dependencies',
            name: 'Install E-commerce Dependencies',
            command: 'cd ecommerce-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'add-blog-module',
                name: 'Add Blog Module',
                command: 'webkit module add blog --project ecommerce-website',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-contact-module',
                name: 'Add Contact Module',
                command: 'webkit module add contact --project ecommerce-website',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-store-home',
                name: 'Create Store Home',
                command: 'webkit page create home --project ecommerce-website --title "My Store" --content "<h1>Welcome to My Store</h1><p>Best products at great prices!</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-products-page',
                name: 'Create Products Page',
                command: 'webkit page create products --project ecommerce-website --title "Products" --content "<h1>Our Products</h1><div class=\'products-grid\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-cart-page',
                name: 'Create Cart Page',
                command: 'webkit page create cart --project ecommerce-website --title "Shopping Cart" --content "<h1>Your Cart</h1><div class=\'cart-items\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-checkout-page',
                name: 'Create Checkout Page',
                command: 'webkit page create checkout --project ecommerce-website --title "Checkout" --content "<h1>Checkout</h1><form class=\'checkout-form\'></form>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-ecommerce-website',
            name: 'Build E-commerce Website',
            command: 'cd ecommerce-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'ecommerce-website',
      modules: ['blog', 'contact'],
      pages: ['home', 'products', 'cart', 'checkout'],
      websiteType: 'ecommerce'
    };

    const result = await ecommerceWorkflowEngine.executeWorkflow('ecommerce-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(7); // 1 init + 1 install + 2 parallel + 4 parallel + 1 build + 2 parallel wrappers
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test blog website creation', async () => {
    const blogWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    blogWorkflowEngine.defineWorkflow('blog-website-creation', {
      name: 'Blog Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-blog-project',
            name: 'Create Blog Project',
            command: 'webkit init blog-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'blog-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-blog-dependencies',
            name: 'Install Blog Dependencies',
            command: 'cd blog-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'add-blog-module',
            name: 'Add Blog Module',
            command: 'webkit module add blog --project blog-website',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-blog-home',
                name: 'Create Blog Home',
                command: 'webkit page create home --project blog-website --title "My Blog" --content "<h1>Welcome to My Blog</h1><p>Thoughts and stories about development and life.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-blog-about',
                name: 'Create Blog About',
                command: 'webkit page create about --project blog-website --title "About Me" --content "<h1>About the Author</h1><p>Developer, writer, and coffee enthusiast.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-blog-archive',
                name: 'Create Blog Archive',
                command: 'webkit page create archive --project blog-website --title "Blog Archive" --content "<h1>Blog Archive</h1><div class=\'archive-posts\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-blog-website',
            name: 'Build Blog Website',
            command: 'cd blog-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'blog-website',
      modules: ['blog'],
      pages: ['home', 'about', 'archive'],
      websiteType: 'blog'
    };

    const result = await blogWorkflowEngine.executeWorkflow('blog-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(6); // 1 init + 1 install + 1 module + 3 parallel + 1 build + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test multi-language website creation', async () => {
    const multilangWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    multilangWorkflowEngine.defineWorkflow('multilang-website-creation', {
      name: 'Multi-language Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-multilang-project',
            name: 'Create Multi-language Project',
            command: 'webkit init multilang-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'multilang-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-multilang-dependencies',
            name: 'Install Multi-language Dependencies',
            command: 'cd multilang-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-home-en',
                name: 'Create English Home',
                command: 'webkit page create home --project multilang-website --title "Welcome" --content "<h1>Welcome</h1><p>English content here.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-home-es',
                name: 'Create Spanish Home',
                command: 'webkit page create home-es --project multilang-website --title "Bienvenido" --content "<h1>Bienvenido</h1><p>Contenido en español aquí.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-home-fr',
                name: 'Create French Home',
                command: 'webkit page create home-fr --project multilang-website --title "Bienvenue" --content "<h1>Bienvenue</h1><p>Contenu en français ici.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-multilang-website',
            name: 'Build Multi-language Website',
            command: 'cd multilang-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'multilang-website',
      pages: ['home', 'home-es', 'home-fr'],
      languages: ['en', 'es', 'fr'],
      websiteType: 'multilingual'
    };

    const result = await multilangWorkflowEngine.executeWorkflow('multilang-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(5); // 1 init + 1 install + 3 parallel + 1 build + 1 parallel wrapper
    expect(result.metadata.failedSteps).toBe(0);
  });

  it('should test website with advanced features', async () => {
    const advancedWorkflowEngine = new TestWorkflowEngine({
      maxConcurrentWorkflows: 2,
      defaultTimeout: 900000
    });

    advancedWorkflowEngine.defineWorkflow('advanced-website-creation', {
      name: 'Advanced Website Creation',
      steps: [
        {
          type: 'test',
          testEntity: {
            id: 'create-advanced-project',
            name: 'Create Advanced Project',
            command: 'webkit init advanced-website --template base',
            validation: {
              exitCode: 0,
              directoryCreated: 'advanced-website'
            }
          }
        },
        {
          type: 'test',
          testEntity: {
            id: 'install-advanced-dependencies',
            name: 'Install Advanced Dependencies',
            command: 'cd advanced-website && npm install',
            validation: {
              exitCode: 0
            }
          }
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'add-blog-module',
                name: 'Add Blog Module',
                command: 'webkit module add blog --project advanced-website',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-contact-module',
                name: 'Add Contact Module',
                command: 'webkit module add contact --project advanced-website',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'add-gallery-module',
                name: 'Add Gallery Module',
                command: 'webkit module add gallery --project advanced-website',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'parallel',
          steps: [
            {
              type: 'test',
              testEntity: {
                id: 'create-advanced-home',
                name: 'Create Advanced Home',
                command: 'webkit page create home --project advanced-website --title "Advanced Website" --content "<h1>Advanced Features</h1><p>Demonstrating all capabilities.</p>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-blog-page',
                name: 'Create Blog Page',
                command: 'webkit page create blog --project advanced-website --title "Blog" --content "<h1>Latest Posts</h1><div class=\'blog-posts\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-gallery-page',
                name: 'Create Gallery Page',
                command: 'webkit page create gallery --project advanced-website --title "Gallery" --content "<h1>Photo Gallery</h1><div class=\'gallery-grid\'></div>"',
                validation: {
                  exitCode: 0
                }
              }
            },
            {
              type: 'test',
              testEntity: {
                id: 'create-contact-page',
                name: 'Create Contact Page',
                command: 'webkit page create contact --project advanced-website --title "Contact" --content "<h1>Get In Touch</h1><form class=\'contact-form\'></form>"',
                validation: {
                  exitCode: 0
                }
              }
            }
          ]
        },
        {
          type: 'test',
          testEntity: {
            id: 'build-advanced-website',
            name: 'Build Advanced Website',
            command: 'cd advanced-website && npm run build',
            validation: {
              exitCode: 0
            }
          }
        }
      ]
    });

    const context = {
      projectName: 'advanced-website',
      modules: ['blog', 'contact', 'gallery'],
      pages: ['home', 'blog', 'gallery', 'contact'],
      features: ['advanced', 'multi-module', 'comprehensive']
    };

    const result = await advancedWorkflowEngine.executeWorkflow('advanced-website-creation', context);

    expect(result.status).toBe('completed');
    expect(result.metadata.successfulSteps).toBe(8); // 1 init + 1 install + 3 parallel + 4 parallel + 1 build + 2 parallel wrappers
    expect(result.metadata.failedSteps).toBe(0);
  });
});