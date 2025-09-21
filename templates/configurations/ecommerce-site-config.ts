// E-commerce Website Configuration Template
// Use this for online stores, product catalogs, and shopping sites

export const siteConfig = {
  name: "Your Store Name",
  description: "Premium products and exceptional service",
  url: "https://yourstore.com",
  ogImage: "/og.jpg",
  links: {
    instagram: "https://instagram.com/yourstore",
    facebook: "https://facebook.com/yourstore",
    twitter: "https://twitter.com/yourstore",
    pinterest: "https://pinterest.com/yourstore"
  },
  theme: {
    name: "corporate",
    primary: "emerald", // Green for trust and growth
    secondary: "stone",
    radius: "0.5rem"
  },
  features: {
    darkMode: false,
    wishlist: true,
    reviews: true,
    inventoryTracking: true
  }
}

export const envConfig = {
  development: {
    apiUrl: "http://localhost:3001/api",
    analytics: false,
    debug: true,
    stripeKey: "pk_test_...",
    currency: "USD",
    taxRate: 0.08
  },
  staging: {
    apiUrl: "https://staging-api.yourstore.com",
    analytics: true,
    debug: false,
    stripeKey: process.env.STRIPE_TEST_KEY,
    currency: "USD",
    taxRate: 0.08
  },
  production: {
    apiUrl: "https://api.yourstore.com",
    analytics: true,
    debug: false,
    stripeKey: process.env.STRIPE_PUBLISHABLE_KEY,
    currency: "USD",
    taxRate: 0.08
  }
}

// E-commerce specific configuration
export const storeConfig = {
  currency: {
    code: "USD",
    symbol: "$",
    locale: "en-US"
  },
  shipping: {
    freeShippingThreshold: 50,
    standardRate: 5.99,
    expressRate: 12.99,
    countries: ["US", "CA", "UK", "AU"]
  },
  tax: {
    rate: 0.08,
    included: false,
    regions: {
      "CA": 0.13, // Canada GST/HST
      "UK": 0.20, // UK VAT
      "AU": 0.10  // Australia GST
    }
  },
  payment: {
    methods: ["card", "paypal", "apple_pay", "google_pay"],
    currencies: ["USD", "CAD", "GBP", "EUR", "AUD"]
  },
  inventory: {
    lowStockThreshold: 10,
    outOfStockMessage: "Out of stock",
    backorderMessage: "Backordered - ships in 2-3 weeks"
  }
}

// Product categories configuration
export const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Latest gadgets and tech accessories",
    featured: true
  },
  {
    name: "Clothing",
    slug: "clothing",
    description: "Fashion and apparel for all seasons",
    featured: true
  },
  {
    name: "Home & Garden",
    slug: "home-garden",
    description: "Beautiful items for your home",
    featured: false
  },
  {
    name: "Books",
    slug: "books",
    description: "Bestsellers and rare finds",
    featured: false
  }
]