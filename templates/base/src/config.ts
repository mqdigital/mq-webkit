export const siteConfig = {
  name: "My Website",
  description: "A modern website built with WebKit CLI",
  url: "https://mywebsite.com",
  ogImage: "/og.jpg",
  links: {
    twitter: "https://twitter.com/mywebsite",
    github: "https://github.com/mywebsite"
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false
  },
  production: {
    apiUrl: "https://mywebsite.com/api",
    analytics: true
  }
}