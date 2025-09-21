import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';
import { FileStorage } from './storage';

// RSS feed configuration schema
export const RSSFeedConfigSchema = z.object({
  feedPath: z.string().default('./feeds'),
  enableValidation: z.boolean().default(true),
  enableCaching: z.boolean().default(true),
  enableCompression: z.boolean().default(true),
  cacheTTL: z.number().min(1000).default(300000), // 5 minutes
  maxItems: z.number().min(1).default(50),
  enableAtom: z.boolean().default(true),
  enableJson: z.boolean().default(true),
  enableSitemap: z.boolean().default(true),
  defaultAuthor: z.string().optional(),
  defaultLanguage: z.string().default('en'),
  defaultCopyright: z.string().optional(),
  enableAnalytics: z.boolean().default(true),
  enablePodcast: z.boolean().default(false),
  customNamespaces: z.record(z.string()).optional(),
  customElements: z.array(z.any()).optional(),
});

export type RSSFeedConfig = z.infer<typeof RSSFeedConfigSchema>;

// RSS channel schema
export const RSSChannelSchema = z.object({
  title: z.string(),
  description: z.string(),
  link: z.string().url(),
  language: z.string().default('en'),
  copyright: z.string().optional(),
  managingEditor: z.string().optional(),
  webMaster: z.string().optional(),
  pubDate: z.date(),
  lastBuildDate: z.date(),
  category: z.string().optional(),
  generator: z.string().default('Webkit RSS Generator'),
  docs: z.string().default('https://www.rssboard.org/rss-specification'),
  ttl: z.number().optional(),
  image: z.object({
    url: z.string().url(),
    title: z.string(),
    link: z.string().url(),
    width: z.number().min(1).max(144).optional(),
    height: z.number().min(1).max(400).optional(),
    description: z.string().optional(),
  }).optional(),
  skipHours: z.array(z.number().min(0).max(23)).optional(),
  skipDays: z.array(z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])).optional(),
  customElements: z.record(z.any()).optional(),
});

export type RSSChannel = z.infer<typeof RSSChannelSchema>;

// RSS item schema
export const RSSItemSchema = z.object({
  title: z.string(),
  description: z.string(),
  link: z.string().url(),
  guid: z.string(),
  pubDate: z.date(),
  author: z.string().optional(),
  category: z.array(z.string()).optional(),
  comments: z.string().url().optional(),
  enclosure: z.object({
    url: z.string().url(),
    length: z.number(),
    type: z.string(),
  }).optional(),
  source: z.object({
    url: z.string().url(),
    title: z.string(),
  }).optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  image: z.string().url().optional(),
  duration: z.string().optional(), // For podcasts
  explicit: z.enum(['yes', 'no', 'clean']).optional(), // For podcasts
  customElements: z.record(z.any()).optional(),
});

export type RSSItem = z.infer<typeof RSSItemSchema>;

// Podcast specific schemas
export const PodcastChannelSchema = RSSChannelSchema.extend({
  author: z.string(),
  subtitle: z.string(),
  summary: z.string(),
  image: z.object({
    url: z.string().url(),
    title: z.string(),
    link: z.string().url(),
  }).optional(),
  categories: z.array(z.object({
    name: z.string(),
    subCategories: z.array(z.string()).optional(),
  })).optional(),
  explicit: z.enum(['yes', 'no', 'clean']).default('no'),
  keywords: z.array(z.string()).optional(),
  owner: z.object({
    name: z.string(),
    email: z.string().email(),
  }).optional(),
  type: z.enum(['episodic', 'serial']).default('episodic'),
  complete: z.boolean().default(false),
  block: z.boolean().default(false),
  customElements: z.record(z.any()).optional(),
});

export type PodcastChannel = z.infer<typeof PodcastChannelSchema>;

export const PodcastItemSchema = RSSItemSchema.extend({
  author: z.string(),
  subtitle: z.string(),
  summary: z.string(),
  image: z.string().url().optional(),
  duration: z.string(),
  explicit: z.enum(['yes', 'no', 'clean']).default('no'),
  keywords: z.array(z.string()).optional(),
  season: z.number().optional(),
  episode: z.number().optional(),
  episodeType: z.enum(['full', 'trailer', 'bonus']).default('full'),
  block: z.boolean().default(false),
  customElements: z.record(z.any()).optional(),
});

export type PodcastItem = z.infer<typeof PodcastItemSchema>;

// RSS feed analytics schema
export const RSSFeedAnalyticsSchema = z.object({
  totalFeeds: z.number(),
  totalItems: z.number(),
  averageItemsPerFeed: z.number(),
  mostPopularFeeds: z.array(z.object({
    feedId: z.string(),
    title: z.string(),
    subscribers: z.number(),
    downloads: z.number(),
  })),
  topItems: z.array(z.object({
    itemId: z.string(),
    title: z.string(),
    downloads: z.number(),
    shares: z.number(),
  })),
  dailyStats: z.array(z.object({
    date: z.string(),
    requests: z.number(),
    downloads: z.number(),
    subscribers: z.number(),
  })),
});

export type RSSFeedAnalytics = z.infer<typeof RSSFeedAnalyticsSchema>;

export class RSSService {
  private config: RSSFeedConfig;
  private storage: FileStorage;
  private cache: Map<string, { feed: string; timestamp: number; ttl: number }> = new Map();
  private feeds: Map<string, { channel: RSSChannel; items: RSSItem[] }> = new Map();
  private analytics: Map<string, RSSFeedAnalytics> = new Map();

  constructor(config: RSSFeedConfig = {}) {
    this.config = RSSFeedConfigSchema.parse(config);
    this.storage = new FileStorage({
      basePath: this.config.feedPath,
      enableCompression: this.config.enableCompression,
      enableEncryption: false,
      enableVersioning: true,
      enableBackups: true,
      backupInterval: 86400000, // 24 hours
      maxBackups: 7,
    });

    this.loadFeeds();
  }

  private async loadFeeds(): Promise<void> {
    try {
      const feedsData = await this.storage.read('feeds.json', {
        encoding: 'utf-8',
        fallback: '{}',
      });

      const data = JSON.parse(feedsData);
      this.feeds = new Map(data.feeds || []);
      this.analytics = new Map(data.analytics || []);
    } catch (error) {
      console.error('Failed to load RSS feeds:', error);
    }
  }

  private async saveFeeds(): Promise<void> {
    try {
      const data = {
        feeds: Array.from(this.feeds.entries()),
        analytics: Array.from(this.analytics.entries()),
        timestamp: Date.now(),
      };

      await this.storage.write('feeds.json', JSON.stringify(data, null, 2), {
        encoding: 'utf-8',
      });
    } catch (error) {
      console.error('Failed to save RSS feeds:', error);
    }
  }

  private generateRSSXML(channel: RSSChannel, items: RSSItem[]): string {
    const namespaces = {
      'xmlns:content': 'http://purl.org/rss/1.0/modules/content/',
      'xmlns:dc': 'http://purl.org/dc/elements/1.1/',
      'xmlns:atom': 'http://www.w3.org/2005/Atom',
      ...this.config.customNamespaces,
    };

    const namespaceString = Object.entries(namespaces)
      .map(([prefix, uri]) => ` ${prefix}="${uri}"`)
      .join('');

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"${namespaceString}>
  <channel>
    <title>${this.escapeXML(channel.title)}</title>
    <description>${this.escapeXML(channel.description)}</description>
    <link>${channel.link}</link>
    <language>${channel.language}</language>
    <copyright>${channel.copyright || ''}</copyright>
    <managingEditor>${channel.managingEditor || ''}</managingEditor>
    <webMaster>${channel.webMaster || ''}</webMaster>
    <pubDate>${channel.pubDate.toUTCString()}</pubDate>
    <lastBuildDate>${channel.lastBuildDate.toUTCString()}</lastBuildDate>
    <generator>${channel.generator}</generator>
    <docs>${channel.docs}</docs>`;

    if (channel.ttl) {
      xml += `\n    <ttl>${channel.ttl}</ttl>`;
    }

    if (channel.image) {
      xml += `
    <image>
      <url>${channel.image.url}</url>
      <title>${this.escapeXML(channel.image.title)}</title>
      <link>${channel.image.link}</link>`;
      if (channel.image.width) xml += `\n      <width>${channel.image.width}</width>`;
      if (channel.image.height) xml += `\n      <height>${channel.image.height}</height>`;
      if (channel.image.description) xml += `\n      <description>${this.escapeXML(channel.image.description)}</description>`;
      xml += `\n    </image>`;
    }

    if (channel.skipHours) {
      xml += `\n    <skipHours>`;
      channel.skipHours.forEach(hour => {
        xml += `\n      <hour>${hour}</hour>`;
      });
      xml += `\n    </skipHours>`;
    }

    if (channel.skipDays) {
      xml += `\n    <skipDays>`;
      channel.skipDays.forEach(day => {
        xml += `\n      <day>${day}</day>`;
      });
      xml += `\n    </skipDays>`;
    }

    // Add custom elements
    if (channel.customElements) {
      Object.entries(channel.customElements).forEach(([key, value]) => {
        xml += `\n    <${key}>${this.escapeXML(String(value))}</${key}>`;
      });
    }

    xml += '\n';

    items.forEach(item => {
      xml += `    <item>
      <title>${this.escapeXML(item.title)}</title>
      <description>${this.escapeXML(item.description)}</description>
      <link>${item.link}</link>
      <guid isPermaLink="true">${item.guid}</guid>
      <pubDate>${item.pubDate.toUTCString()}</pubDate>`;

      if (item.author) {
        xml += `\n      <author>${item.author}</author>`;
      }

      if (item.category) {
        item.category.forEach(cat => {
          xml += `\n      <category>${this.escapeXML(cat)}</category>`;
        });
      }

      if (item.comments) {
        xml += `\n      <comments>${item.comments}</comments>`;
      }

      if (item.enclosure) {
        xml += `\n      <enclosure url="${item.enclosure.url}" length="${item.enclosure.length}" type="${item.enclosure.type}" />`;
      }

      if (item.source) {
        xml += `\n      <source url="${item.source.url}">${this.escapeXML(item.source.title)}</source>`;
      }

      if (item.content) {
        xml += `\n      <content:encoded><![CDATA[${item.content}]]></content:encoded>`;
      }

      if (item.image) {
        xml += `\n      <enclosure url="${item.image}" length="0" type="image/jpeg" />`;
      }

      // Add custom elements
      if (item.customElements) {
        Object.entries(item.customElements).forEach(([key, value]) => {
          xml += `\n      <${key}>${this.escapeXML(String(value))}</${key}>`;
        });
      }

      xml += `\n    </item>\n`;
    });

    xml += `  </channel>
</rss>`;

    return xml;
  }

  private generateAtomFeed(channel: RSSChannel, items: RSSItem[]): string {
    const feedId = channel.link;
    const updated = channel.lastBuildDate.toISOString();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${this.escapeXML(channel.title)}</title>
  <subtitle>${this.escapeXML(channel.description)}</subtitle>
  <link href="${channel.link}" />
  <link rel="self" href="${channel.link}/atom.xml" type="application/atom+xml" />
  <id>${feedId}</id>
  <updated>${updated}</updated>
  <generator>${channel.generator}</generator>`;

    if (channel.author) {
      xml += `\n  <author>
    <name>${channel.author}</name>
  </author>`;
    }

    if (channel.rights) {
      xml += `\n  <rights>${channel.rights}</rights>`;
    }

    items.forEach(item => {
      const itemId = item.guid;
      const itemUpdated = item.pubDate.toISOString();

      xml += `
  <entry>
    <title>${this.escapeXML(item.title)}</title>
    <link href="${item.link}" />
    <id>${itemId}</id>
    <updated>${itemUpdated}</updated>
    <content type="html"><![CDATA[${item.description}]]></content>`;

      if (item.author) {
        xml += `\n    <author>
      <name>${item.author}</name>
    </author>`;
      }

      if (item.summary) {
        xml += `\n    <summary>${this.escapeXML(item.summary)}</summary>`;
      }

      xml += `\n  </entry>`;
    });

    xml += `\n</feed>`;

    return xml;
  }

  private generateJSONFeed(channel: RSSChannel, items: RSSItem[]): string {
    const feed = {
      version: 'https://jsonfeed.org/version/1.1',
      title: channel.title,
      description: channel.description,
      home_page_url: channel.link,
      feed_url: `${channel.link}/feed.json`,
      language: channel.language,
      authors: channel.author ? [{ name: channel.author }] : [],
      items: items.map(item => ({
        id: item.guid,
        url: item.link,
        title: item.title,
        content_html: item.description,
        summary: item.excerpt,
        image: item.image,
        date_published: item.pubDate.toISOString(),
        date_modified: item.pubDate.toISOString(),
        author: item.author ? { name: item.author } : undefined,
        tags: item.category,
        attachments: item.enclosure ? [{
          url: item.enclosure.url,
          mime_type: item.enclosure.type,
          size_in_bytes: item.enclosure.length,
        }] : undefined,
      })),
    };

    return JSON.stringify(feed, null, 2);
  }

  private generateSitemap(channel: RSSChannel, items: RSSItem[]): string {
    const urls = items.map(item => ({
      loc: item.link,
      lastmod: item.pubDate.toISOString(),
      changefreq: 'weekly',
      priority: '0.8',
    }));

    urls.unshift({
      loc: channel.link,
      lastmod: channel.lastBuildDate.toISOString(),
      changefreq: 'daily',
      priority: '1.0',
    });

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    urls.forEach(url => {
      xml += `
  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
    });

    xml += `
</urlset>`;

    return xml;
  }

  private escapeXML(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private validateFeed(feed: { channel: RSSChannel; items: RSSItem[] }): void {
    if (this.config.enableValidation) {
      try {
        RSSChannelSchema.parse(feed.channel);
        feed.items.forEach(item => RSSItemSchema.parse(item));
      } catch (error) {
        throw new Error(`Invalid feed data: ${error}`);
      }
    }
  }

  async createFeed(channel: RSSChannel, items: RSSItem[] = []): Promise<string> {
    const validatedChannel = RSSChannelSchema.parse(channel);
    const validatedItems = items.map(item => RSSItemSchema.parse(item));

    // Sort items by publication date (newest first)
    validatedItems.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

    // Limit items
    const limitedItems = validatedItems.slice(0, this.config.maxItems);

    const feedId = validatedChannel.link;
    const feed = {
      channel: {
        ...validatedChannel,
        lastBuildDate: new Date(),
      },
      items: limitedItems,
    };

    this.validateFeed(feed);
    this.feeds.set(feedId, feed);

    // Clear cache
    this.cache.delete(feedId);

    // Save feeds
    await this.saveFeeds();

    return feedId;
  }

  async updateFeed(feedId: string, updates: Partial<RSSChannel>): Promise<void> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    const updatedChannel = RSSChannelSchema.parse({
      ...feed.channel,
      ...updates,
      lastBuildDate: new Date(),
    });

    feed.channel = updatedChannel;
    this.feeds.set(feedId, feed);

    // Clear cache
    this.cache.delete(feedId);

    // Save feeds
    await this.saveFeeds();
  }

  async addItemToFeed(feedId: string, item: RSSItem): Promise<void> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    const validatedItem = RSSItemSchema.parse(item);
    feed.items.push(validatedItem);

    // Sort items and limit
    feed.items.sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());
    feed.items = feed.items.slice(0, this.config.maxItems);

    // Update last build date
    feed.channel.lastBuildDate = new Date();

    // Clear cache
    this.cache.delete(feedId);

    // Save feeds
    await this.saveFeeds();
  }

  async removeItemFromFeed(feedId: string, itemId: string): Promise<void> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    feed.items = feed.items.filter(item => item.guid !== itemId);
    feed.channel.lastBuildDate = new Date();

    // Clear cache
    this.cache.delete(feedId);

    // Save feeds
    await this.saveFeeds();
  }

  async getFeed(feedId: string, format: 'rss' | 'atom' | 'json' = 'rss'): Promise<string> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    // Check cache
    const cacheKey = `${feedId}_${format}`;
    if (this.config.enableCaching) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.config.cacheTTL) {
        return cached.feed;
      }
    }

    let result: string;

    switch (format) {
      case 'rss':
        result = this.generateRSSXML(feed.channel, feed.items);
        break;
      case 'atom':
        result = this.generateAtomFeed(feed.channel, feed.items);
        break;
      case 'json':
        result = this.generateJSONFeed(feed.channel, feed.items);
        break;
      default:
        throw new Error(`Unsupported format: ${format}`);
    }

    // Cache result
    if (this.config.enableCaching) {
      this.cache.set(cacheKey, {
        feed: result,
        timestamp: Date.now(),
        ttl: this.config.cacheTTL,
      });
    }

    return result;
  }

  async getSitemap(feedId: string): Promise<string> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    return this.generateSitemap(feed.channel, feed.items);
  }

  async createPodcastFeed(channel: PodcastChannel, items: PodcastItem[] = []): Promise<string> {
    const validatedChannel = PodcastChannelSchema.parse(channel);
    const validatedItems = items.map(item => PodcastItemSchema.parse(item));

    // Add iTunes namespace
    const config = {
      ...this.config,
      customNamespaces: {
        'xmlns:itunes': 'http://www.itunes.com/dtds/podcast-1.0.dtd',
        ...this.config.customNamespaces,
      },
    };

    const rssService = new RSSService(config);

    // Convert podcast channel to RSS channel
    const rssChannel: RSSChannel = {
      ...validatedChannel,
      title: validatedChannel.title,
      description: validatedChannel.description,
      link: validatedChannel.link,
      language: validatedChannel.language,
      copyright: validatedChannel.copyright,
      pubDate: validatedChannel.pubDate,
      lastBuildDate: new Date(),
      customElements: {
        'itunes:author': validatedChannel.author,
        'itunes:subtitle': validatedChannel.subtitle,
        'itunes:summary': validatedChannel.summary,
        'itunes:explicit': validatedChannel.explicit,
        'itunes:type': validatedChannel.type,
        ...(validatedChannel.complete && { 'itunes:complete': 'yes' }),
        ...(validatedChannel.block && { 'itunes:block': 'yes' }),
        ...validatedChannel.customElements,
      },
    };

    // Convert podcast items to RSS items
    const rssItems: RSSItem[] = validatedItems.map(item => ({
      ...item,
      customElements: {
        'itunes:author': item.author,
        'itunes:subtitle': item.subtitle,
        'itunes:summary': item.summary,
        'itunes:explicit': item.explicit,
        'itunes:duration': item.duration,
        ...(item.season && { 'itunes:season': item.season.toString() }),
        ...(item.episode && { 'itunes:episode': item.episode.toString() }),
        'itunes:episodeType': item.episodeType,
        ...(item.block && { 'itunes:block': 'yes' }),
        ...item.customElements,
      },
    }));

    return rssService.createFeed(rssChannel, rssItems);
  }

  async getFeedList(): Promise<Array<{ id: string; title: string; itemCount: number; lastUpdated: Date }>> {
    return Array.from(this.feeds.entries()).map(([id, feed]) => ({
      id,
      title: feed.channel.title,
      itemCount: feed.items.length,
      lastUpdated: feed.channel.lastBuildDate,
    }));
  }

  async getFeedStats(feedId: string): Promise<{
    totalItems: number;
    oldestItem: Date | null;
    newestItem: Date | null;
    averageInterval: number;
    categories: string[];
  }> {
    const feed = this.feeds.get(feedId);
    if (!feed) {
      throw new Error(`Feed not found: ${feedId}`);
    }

    if (feed.items.length === 0) {
      return {
        totalItems: 0,
        oldestItem: null,
        newestItem: null,
        averageInterval: 0,
        categories: [],
      };
    }

    const sortedItems = [...feed.items].sort((a, b) => a.pubDate.getTime() - b.pubDate.getTime());
    const newestItem = sortedItems[sortedItems.length - 1];
    const oldestItem = sortedItems[0];

    let totalInterval = 0;
    for (let i = 1; i < sortedItems.length; i++) {
      totalInterval += sortedItems[i].pubDate.getTime() - sortedItems[i - 1].pubDate.getTime();
    }

    const categories = new Set<string>();
    feed.items.forEach(item => {
      if (item.category) {
        item.category.forEach(cat => categories.add(cat));
      }
    });

    return {
      totalItems: feed.items.length,
      oldestItem: oldestItem.pubDate,
      newestItem: newestItem.pubDate,
      averageInterval: sortedItems.length > 1 ? totalInterval / (sortedItems.length - 1) : 0,
      categories: Array.from(categories),
    };
  }

  async deleteFeed(feedId: string): Promise<void> {
    this.feeds.delete(feedId);
    this.cache.delete(feedId);
    await this.saveFeeds();
  }

  async clearCache(): Promise<void> {
    this.cache.clear();
  }

  async generateAllFeeds(): Promise<Map<string, string[]>> {
    const results = new Map<string, string[]>();

    for (const [feedId, feed] of this.feeds.entries()) {
      const formats: string[] = [];

      try {
        if (this.config.enableValidation) {
          const rss = await this.getFeed(feedId, 'rss');
          formats.push('rss');
        }

        if (this.config.enableAtom) {
          const atom = await this.getFeed(feedId, 'atom');
          formats.push('atom');
        }

        if (this.config.enableJson) {
          const json = await this.getFeed(feedId, 'json');
          formats.push('json');
        }

        if (this.config.enableSitemap) {
          const sitemap = await this.getSitemap(feedId);
          formats.push('sitemap');
        }

        results.set(feedId, formats);
      } catch (error) {
        console.error(`Error generating feed ${feedId}:`, error);
        results.set(feedId, []);
      }
    }

    return results;
  }

  destroy(): void {
    this.cache.clear();
    this.feeds.clear();
    this.analytics.clear();
  }
}