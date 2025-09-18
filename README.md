# mq-webkit
A CLI based website development toolkit

## Specify

/specify We're building webkit, a very easy to use CLI-based tool for rapidly building and
  maintaining standardised and templated client websites. Similarly to shadcn-svelte, our
  solution will offer simple commands like `webkit init` which will guide the developer
  through an interactive CLI (similar design to the `sv create` and `shadcn-svelte install
  button' CLI UX/DX) which will configure required dependencies/versions, perform initial
  setup, etc. `webkit template modern` should be able to install full, ready-to-go website
  templates for very fast website building with all standard pages, features, etc. The star
  of the show that all other functions rely on is `webkit add blog' and other
  component/fucntion add commands that help to build out all potentially required website
  functions, add pages, add UI components, update existing implementations if the latest
  `webkit add blog` definition is different to the currently implemented one (like how
  shadcn-svelte handles it), etc. All websites need to be SEO-first, mobile-first, highly
  performant, achieve perfect Lighthouse scores, be accessible friendly, etc. as required
  to build exceptional websites. All website component should 100% conform to a consistent
  and universally theme-able implementation for easy client branding at a global/per
  website level.

  ## Plan

  /plan is running… You've already accounted for the following: "The applictaion uses as few 
libraries as possible to reduce maintenance requirements. Webkit uses vite, sveltekit 2, svelte 5 
with all the latest syntax, typescript, tailwind css, daisy ui for all component theming that follows
 all daisy ui standard to allow our components and templates to be completely theme-able/brandable 
per client werbsite via app.css and light/dark mode, payload CMS for CMS, cloudflare workers for 
hosting, cloudflare d1 for SQLite (required by payload CMS), terraform for deploying and setting 
default environmnet variables and managing client specific variables as needed (eg. the contact form 
will default to sending from our included emial but if they wanted to use their own, they can), one 
repo per client website, an efficient build/dev/test envioronment that allows testing new 
componennts, helpers, etc. without having to publish the package again, Umami hosted integration 
(should work with self hosted version too), prefer css over javascript for any animations, modular 
component based code design, well structured component library like shadcn-svelte, Payload CMS should
 be used for blog content and testimonial management and review management and case-study management 
and project management, RSS feeds should dynamically inlcude any content on the website, sitemap.xml 
should be dynamically generated too, all pages should be SSR-first but please also include ultracite 
for code consistency across all repos (webkit and client repos), please also note that our CLI should
 be able to manage/update website dependencies too. CLI components should be left untouched whenever 
possible so that they can be upgraded more seamlessly from version to version" but please also 
include bun for all package management in all repos, not npm/pnpm/etc..