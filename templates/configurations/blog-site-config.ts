// Blog Website Configuration Template
// Use this for personal blogs, company blogs, or content-heavy sites

export const siteConfig = {
  name: "Your Blog Name",
  description: "Insights, tutorials, and thoughts on [your niche]",
  url: "https://yourblog.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/yourblog",
    github: "https://github.com/yourblog",
    linkedin: "https://linkedin.com/company/yourblog",
    youtube: "https://youtube.com/@yourblog",
    rss: "https://yourblog.com/rss.xml"
  },
  theme: {
    name: "light", // Clean reading experience
    primary: "slate", // Professional gray tones
    secondary: "neutral",
    radius: "0.25rem" // Subtle rounded corners
  },
  features: {
    darkMode: true,
    comments: true,
    newsletter: true,
    search: true,
    readingTime: true
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true,
    comments: {
      provider: "disqus", // or "giscus"
      siteId: "your-dev-site"
    }
  },
  production: {
    apiUrl: "https://api.yourblog.com",
    analytics: true,
    debug: false,
    comments: {
      provider: "giscus",
      repo: "yourblog/yourblog",
      repoId: "R_kgDO...",
      category: "General",
      categoryId: "DIC_kwDO..."
    }
  }
}

// Blog-specific configuration
export const blogConfig = {
  author: {
    name: "Your Name",
    bio: "Writer, developer, and creator sharing insights about [your niche]",
    avatar: "/avatar.jpg",
    social: {
      twitter: "@yourhandle",
      github: "yourusername",
      linkedin: "in/yourusername"
    }
  },
  posts: {
    perPage: 10,
    excerptLength: 160,
    featuredPosts: 5,
    relatedPosts: 3,
    readingTime: true
  },
  categories: [
    {
      name: "Web Development",
      slug: "web-development",
      description: "Articles about modern web technologies",
      color: "blue"
    },
    {
      name: "Design",
      slug: "design",
      description: "UI/UX design principles and practices",
      color: "purple"
    },
    {
      name: "Productivity",
      slug: "productivity",
      description: "Tips and tools for working smarter",
      color: "green"
    },
    {
      name: "Tutorials",
      slug: "tutorials",
      description: "Step-by-step guides and walkthroughs",
      color: "orange"
    }
  ],
  tags: [
    "javascript", "typescript", "react", "vue", "svelte",
    "css", "tailwind", "nodejs", "productivity", "design"
  ],
  newsletter: {
    provider: "convertkit", // or "mailchimp", "substack"
    formId: "your-form-id",
    apiKey: process.env.CONVERTKIT_API_KEY
  },
  seo: {
    titleTemplate: "%s | Your Blog Name",
    descriptionTemplate: "Read about %s and more at Your Blog Name",
    openGraph: {
      type: "website",
      locale: "en_US",
      site_name: "Your Blog Name"
    },
    twitter: {
      handle: "@yourhandle",
      cardType: "summary_large_image"
    }
  }
}

// RSS feed configuration
export const rssConfig = {
  title: "Your Blog Name - RSS Feed",
  description: "Latest posts from Your Blog Name",
  feedUrl: "https://yourblog.com/rss.xml",
  siteUrl: "https://yourblog.com",
  language: "en",
  copyright: `© ${new Date().getFullYear()} Your Blog Name. All rights reserved.`,
  managingEditor: "your.email@example.com (Your Name)",
  webMaster: "your.email@example.com (Your Name)",
  categories: ["Technology", "Web Development", "Design"]
}