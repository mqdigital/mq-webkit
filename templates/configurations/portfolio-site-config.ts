// Portfolio Website Configuration Template
// Use this for personal portfolio, artist portfolio, or agency portfolio sites

export const siteConfig = {
  name: "Your Name / Portfolio",
  description: "Creative professional showcasing work and expertise",
  url: "https://yourportfolio.com",
  ogImage: "/og.jpg",
  links: {
    github: "https://github.com/yourusername",
    linkedin: "https://linkedin.com/in/yourusername",
    twitter: "https://twitter.com/yourusername",
    dribbble: "https://dribbble.com/yourusername",
    behance: "https://behance.net/yourusername"
  },
  theme: {
    name: "dark", // or "corporate" for professional look
    primary: "blue",
    secondary: "gray",
    radius: "0.75rem" // Slightly rounded for modern look
  },
  features: {
    darkMode: true,
    animations: true,
    parallax: true
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true,
    contactForm: {
      recipient: "dev@yourportfolio.com",
      subject: "Portfolio Contact Form (DEV)"
    }
  },
  production: {
    apiUrl: "https://api.yourportfolio.com",
    analytics: true,
    debug: false,
    contactForm: {
      recipient: "hello@yourportfolio.com",
      subject: "New Portfolio Inquiry"
    }
  }
}

// Portfolio-specific configuration
export const portfolioConfig = {
  categories: [
    "Web Design",
    "UI/UX",
    "Branding",
    "Photography",
    "Illustration"
  ],
  skills: [
    "React",
    "Vue.js",
    "Svelte",
    "TypeScript",
    "Node.js",
    "Figma",
    "Adobe Creative Suite"
  ],
  contact: {
    email: "hello@yourportfolio.com",
    phone: "+1 (555) 123-4567",
    location: "Your City, Country",
    availability: "Available for freelance work"
  }
}