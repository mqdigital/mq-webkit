import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';
import { FileStorage } from './storage';

// Search result schema
export const SearchResultSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  excerpt: z.string(),
  url: z.string(),
  type: z.string(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  score: z.number(),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type SearchResult = z.infer<typeof SearchResultSchema>;

// Search query schema
export const SearchQuerySchema = z.object({
  query: z.string(),
  type: z.string().optional(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
  sortBy: z.enum(['relevance', 'date', 'title']).default('relevance'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  fuzzy: z.boolean().default(true),
  includeContent: z.boolean().default(false),
  filters: z.record(z.any()).optional(),
});

export type SearchQuery = z.infer<typeof SearchQuerySchema>;

// Search index configuration schema
export const SearchIndexConfigSchema = z.object({
  indexPath: z.string().default('./search'),
  enableStemming: z.boolean().default(true),
  enableStopWords: z.boolean().default(true),
  enableSynonyms: z.boolean().default(true),
  enableFuzzy: z.boolean().default(true),
  minTermLength: z.number().min(1).default(2),
  maxTermLength: z.number().min(1).default(50),
  excerptLength: z.number().min(50).default(200),
  maxResults: z.number().min(1).default(100),
  cacheSize: z.number().min(1).default(1000),
  indexBatchSize: z.number().min(1).default(100),
  autoReindex: z.boolean().default(true),
  reindexInterval: z.number().min(1000).default(3600000), // 1 hour
  enableLogging: z.boolean().default(true),
  enableAnalytics: z.boolean().default(true),
  enableHighlighting: z.boolean().default(true),
  enableSuggestions: z.boolean().default(true),
  customAnalyzers: z.array(z.any()).optional(),
  customFilters: z.array(z.any()).optional(),
});

export type SearchIndexConfig = z.infer<typeof SearchIndexConfigSchema>;

// Search document schema
export const SearchDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  excerpt: z.string(),
  url: z.string(),
  type: z.string(),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
  metadata: z.record(z.any()).optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  searchableFields: z.array(z.string()).optional(),
  boost: z.number().default(1.0),
});

export type SearchDocument = z.infer<typeof SearchDocumentSchema>;

// Search analytics schema
export const SearchAnalyticsSchema = z.object({
  totalSearches: z.number(),
  totalResults: z.number(),
  averageResultsPerSearch: z.number(),
  topQueries: z.array(z.object({
    query: z.string(),
    count: z.number(),
  })),
  topResults: z.array(z.object({
    id: z.string(),
    count: z.number(),
  })),
  noResultQueries: z.array(z.object({
    query: z.string(),
    count: z.number(),
  })),
  searchTypes: z.record(z.number()),
  dailyStats: z.array(z.object({
    date: z.string(),
    searches: z.number(),
    results: z.number(),
  })),
});

export type SearchAnalytics = z.infer<typeof SearchAnalyticsSchema>;

// Search suggestion schema
export const SearchSuggestionSchema = z.object({
  text: z.string(),
  score: z.number(),
  type: z.string(),
  count: z.number(),
});

export type SearchSuggestion = z.infer<typeof SearchSuggestionSchema>;

export class SearchService {
  private config: SearchIndexConfig;
  private storage: FileStorage;
  private index: Map<string, SearchDocument> = new Map();
  private invertedIndex: Map<string, Set<string>> = new Map();
  private cache: Map<string, { results: SearchResult[]; timestamp: number; ttl: number }> = new Map();
  private analytics: Map<string, number> = new Map();
  private suggestions: Map<string, SearchSuggestion[]> = new Map();
  private stopWords: Set<string> = new Set();
  private synonyms: Map<string, string[]> = new Map();
  private reindexTimer?: NodeJS.Timeout;

  constructor(config: SearchIndexConfig = {}) {
    this.config = SearchIndexConfigSchema.parse(config);
    this.storage = new FileStorage({
      basePath: this.config.indexPath,
      enableCompression: true,
      enableEncryption: false,
      enableVersioning: true,
      enableBackups: true,
      backupInterval: 86400000, // 24 hours
      maxBackups: 7,
    });

    this.initializeStopWords();
    this.initializeSynonyms();
    this.loadIndex();
    this.startReindexTimer();
  }

  private initializeStopWords(): void {
    const commonStopWords = [
      'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
      'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
      'to', 'was', 'were', 'will', 'with', 'the', 'this', 'but', 'they',
      'have', 'had', 'what', 'said', 'each', 'which', 'their', 'time', 'if',
      'up', 'out', 'many', 'then', 'them', 'these', 'so', 'some', 'her',
      'would', 'make', 'like', 'into', 'him', 'has', 'two', 'more', 'very',
      'after', 'words', 'long', 'than', 'first', 'been', 'call', 'who',
      'its', 'now', 'find', 'down', 'day', 'did', 'get', 'come', 'made',
      'may', 'part', 'over', 'new', 'sound', 'take', 'only', 'little',
      'work', 'know', 'place', 'year', 'live', 'back', 'give', 'most',
      'very', 'after', 'thing', 'just', 'name', 'good', 'sentence', 'man',
      'think', 'say', 'great', 'where', 'help', 'through', 'much',
      'before', 'line', 'right', 'old', 'too', 'any', 'same', 'tell',
      'boy', 'follow', 'came', 'want', 'show', 'also', 'around', 'form',
      'three', 'small', 'set', 'put', 'end', 'why', 'try', 'kind', 'hand',
      'another', 'picture', 'change', 'off', 'play', 'spell', 'air',
      'away', 'animal', 'house', 'point', 'page', 'letter', 'mother',
      'answer', 'found', 'study', 'still', 'learn', 'should', 'America',
      'world'
    ];

    this.stopWords = new Set(commonStopWords);
  }

  private initializeSynonyms(): void {
    const synonymGroups = [
      ['web', 'website', 'site', 'online'],
      ['app', 'application', 'software', 'program'],
      ['dev', 'developer', 'development', 'programming'],
      ['design', 'designer', 'ui', 'ux'],
      ['blog', 'article', 'post', 'content'],
      ['project', 'portfolio', 'work', 'case study'],
      ['service', 'product', 'offering', 'solution'],
      ['team', 'staff', 'employee', 'member'],
      ['client', 'customer', 'user', 'audience'],
      ['company', 'business', 'organization', 'firm'],
    ];

    synonymGroups.forEach(group => {
      group.forEach(word => {
        this.synonyms.set(word, group.filter(w => w !== word));
      });
    });
  }

  private async loadIndex(): Promise<void> {
    try {
      const indexData = await this.storage.read('index.json', {
        encoding: 'utf-8',
        fallback: '{}',
      });

      const data = JSON.parse(indexData);
      this.index = new Map(data.index || []);
      this.invertedIndex = new Map(data.invertedIndex || []);
      this.analytics = new Map(data.analytics || []);
      this.suggestions = new Map(data.suggestions || []);
    } catch (error) {
      if (this.config.enableLogging) {
        console.error('Failed to load search index:', error);
      }
    }
  }

  private async saveIndex(): Promise<void> {
    try {
      const data = {
        index: Array.from(this.index.entries()),
        invertedIndex: Array.from(this.invertedIndex.entries()),
        analytics: Array.from(this.analytics.entries()),
        suggestions: Array.from(this.suggestions.entries()),
        timestamp: Date.now(),
      };

      await this.storage.write('index.json', JSON.stringify(data, null, 2), {
        encoding: 'utf-8',
      });
    } catch (error) {
      if (this.config.enableLogging) {
        console.error('Failed to save search index:', error);
      }
    }
  }

  private startReindexTimer(): void {
    if (this.config.autoReindex && this.config.reindexInterval > 0) {
      this.reindexTimer = setInterval(() => {
        this.rebuildIndex().catch(error => {
          if (this.config.enableLogging) {
            console.error('Auto-reindex failed:', error);
          }
        });
      }, this.config.reindexInterval);
    }
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(term =>
        term.length >= this.config.minTermLength &&
        term.length <= this.config.maxTermLength &&
        (!this.config.enableStopWords || !this.stopWords.has(term))
      );
  }

  private stem(term: string): string {
    if (!this.config.enableStemming) {
      return term;
    }

    // Simple stemming rules (can be enhanced with proper stemmer library)
    const rules = [
      { pattern: /ing$/, replacement: '' },
      { pattern: /ed$/, replacement: '' },
      { pattern: /es$/, replacement: '' },
      { pattern: /s$/, replacement: '' },
      { pattern: /ly$/, replacement: '' },
      { pattern: /ment$/, replacement: '' },
      { pattern: /ness$/, replacement: '' },
      { pattern: /ity$/, replacement: '' },
      { pattern: /ion$/, replacement: '' },
    ];

    let stemmed = term;
    for (const rule of rules) {
      if (rule.pattern.test(stemmed)) {
        stemmed = stemmed.replace(rule.pattern, rule.replacement);
        break;
      }
    }

    return stemmed || term;
  }

  private expandSynonyms(terms: string[]): string[] {
    if (!this.config.enableSynonyms) {
      return terms;
    }

    const expanded = [...terms];
    terms.forEach(term => {
      const synonyms = this.synonyms.get(term);
      if (synonyms) {
        expanded.push(...synonyms);
      }
    });

    return [...new Set(expanded)];
  }

  private generateExcerpt(content: string, query: string): string {
    const terms = this.tokenize(query);
    const contentLower = content.toLowerCase();

    let bestMatch = '';
    let bestScore = 0;

    // Find the best matching section
    for (let i = 0; i < content.length - this.config.excerptLength; i += 50) {
      const section = content.substring(i, i + this.config.excerptLength);
      const sectionLower = section.toLowerCase();

      let score = 0;
      terms.forEach(term => {
        if (sectionLower.includes(term)) {
          score++;
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestMatch = section;
      }
    }

    if (bestScore === 0) {
      return content.substring(0, this.config.excerptLength) + '...';
    }

    return bestMatch + '...';
  }

  private calculateScore(document: SearchDocument, query: string): number {
    const terms = this.tokenize(query);
    const expandedTerms = this.expandSynonyms(terms);
    const documentText = `${document.title} ${document.excerpt} ${document.content}`.toLowerCase();

    let score = 0;

    // Calculate term frequency
    expandedTerms.forEach(term => {
      const termCount = (documentText.match(new RegExp(term, 'g')) || []).length;
      score += termCount;
    });

    // Apply boost
    score *= document.boost;

    // Boost based on recency
    const ageInDays = (Date.now() - document.updatedAt.getTime()) / (1000 * 60 * 60 * 24);
    if (ageInDays < 30) {
      score *= 1.2;
    } else if (ageInDays < 90) {
      score *= 1.1;
    }

    // Boost based on title match
    const titleLower = document.title.toLowerCase();
    if (titleLower.includes(query.toLowerCase())) {
      score *= 1.5;
    }

    return score;
  }

  private highlightText(text: string, query: string): string {
    if (!this.config.enableHighlighting) {
      return text;
    }

    const terms = this.tokenize(query);
    let highlighted = text;

    terms.forEach(term => {
      const regex = new RegExp(`(${term})`, 'gi');
      highlighted = highlighted.replace(regex, '<mark>$1</mark>');
    });

    return highlighted;
  }

  async indexDocument(document: SearchDocument): Promise<void> {
    const validatedDoc = SearchDocumentSchema.parse(document);

    // Add to main index
    this.index.set(validatedDoc.id, validatedDoc);

    // Update inverted index
    const searchableText = `${validatedDoc.title} ${validatedDoc.excerpt} ${validatedDoc.content}`;
    const terms = this.tokenize(searchableText);
    const stemmedTerms = terms.map(term => this.stem(term));

    stemmedTerms.forEach(term => {
      if (!this.invertedIndex.has(term)) {
        this.invertedIndex.set(term, new Set());
      }
      this.invertedIndex.get(term)!.add(validatedDoc.id);
    });

    // Update suggestions
    this.updateSuggestions(validatedDoc);

    // Save index
    await this.saveIndex();

    // Clear cache
    this.cache.clear();
  }

  async indexDocuments(documents: SearchDocument[]): Promise<void> {
    const batchSize = this.config.indexBatchSize;

    for (let i = 0; i < documents.length; i += batchSize) {
      const batch = documents.slice(i, i + batchSize);

      await Promise.all(batch.map(doc => this.indexDocument(doc)));

      if (this.config.enableLogging) {
        console.log(`Indexed batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(documents.length / batchSize)}`);
      }
    }
  }

  async search(query: SearchQuery): Promise<{ results: SearchResult[]; total: number; suggestions?: SearchSuggestion[] }> {
    const validatedQuery = SearchQuerySchema.parse(query);

    // Check cache first
    const cacheKey = JSON.stringify(validatedQuery);
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < 300000) { // 5 minutes cache
      return { results: cached.results, total: cached.results.length };
    }

    // Get matching document IDs
    const terms = this.tokenize(validatedQuery.query);
    const expandedTerms = this.expandSynonyms(terms);
    const stemmedTerms = expandedTerms.map(term => this.stem(term));

    const matchingIds = new Set<string>();

    stemmedTerms.forEach(term => {
      const termDocs = this.invertedIndex.get(term);
      if (termDocs) {
        termDocs.forEach(id => matchingIds.add(id));
      }
    });

    // Filter and score documents
    let results: SearchResult[] = [];

    matchingIds.forEach(id => {
      const document = this.index.get(id);
      if (document) {
        // Apply filters
        if (validatedQuery.type && document.type !== validatedQuery.type) {
          return;
        }
        if (validatedQuery.category && document.category !== validatedQuery.category) {
          return;
        }
        if (validatedQuery.tags && !validatedQuery.tags.some(tag => document.tags?.includes(tag))) {
          return;
        }

        const score = this.calculateScore(document, validatedQuery.query);
        const excerpt = this.generateExcerpt(document.content, validatedQuery.query);

        const result: SearchResult = {
          id: document.id,
          title: this.highlightText(document.title, validatedQuery.query),
          content: validatedQuery.includeContent ? this.highlightText(document.content, validatedQuery.query) : '',
          excerpt: this.highlightText(excerpt, validatedQuery.query),
          url: document.url,
          type: document.type,
          category: document.category,
          tags: document.tags,
          score,
          metadata: document.metadata,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
        };

        results.push(result);
      }
    });

    // Sort results
    results.sort((a, b) => {
      switch (validatedQuery.sortBy) {
        case 'date':
          return validatedQuery.sortOrder === 'desc'
            ? b.updatedAt.getTime() - a.updatedAt.getTime()
            : a.updatedAt.getTime() - b.updatedAt.getTime();
        case 'title':
          return validatedQuery.sortOrder === 'desc'
            ? b.title.localeCompare(a.title)
            : a.title.localeCompare(b.title);
        default: // relevance
          return validatedQuery.sortOrder === 'desc'
            ? b.score - a.score
            : a.score - b.score;
      }
    });

    // Apply pagination
    const total = results.length;
    const paginatedResults = results.slice(
      validatedQuery.offset,
      validatedQuery.offset + validatedQuery.limit
    );

    // Get suggestions if enabled
    let suggestions: SearchSuggestion[] = [];
    if (this.config.enableSuggestions) {
      suggestions = this.getSuggestions(validatedQuery.query);
    }

    // Cache results
    if (this.cache.size < this.config.cacheSize) {
      this.cache.set(cacheKey, {
        results: paginatedResults,
        timestamp: Date.now(),
        ttl: 300000,
      });
    }

    // Update analytics
    if (this.config.enableAnalytics) {
      this.updateAnalytics(validatedQuery, results.length);
    }

    return {
      results: paginatedResults,
      total,
      suggestions: suggestions.length > 0 ? suggestions : undefined
    };
  }

  private updateSuggestions(document: SearchDocument): void {
    const terms = this.tokenize(`${document.title} ${document.excerpt}`);

    terms.forEach(term => {
      const existing = this.suggestions.get(term) || [];
      const suggestion = existing.find(s => s.text === term);

      if (suggestion) {
        suggestion.count++;
      } else {
        existing.push({
          text: term,
          score: 1,
          type: document.type,
          count: 1,
        });
      }

      this.suggestions.set(term, existing);
    });
  }

  private getSuggestions(query: string): SearchSuggestion[] {
    const queryTerms = this.tokenize(query);
    const allSuggestions: SearchSuggestion[] = [];

    this.suggestions.forEach((suggestions, term) => {
      if (queryTerms.some(qTerm => term.startsWith(qTerm))) {
        allSuggestions.push(...suggestions);
      }
    });

    return allSuggestions
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  private updateAnalytics(query: SearchQuery, resultCount: number): void {
    const queryKey = JSON.stringify(query);
    this.analytics.set(queryKey, (this.analytics.get(queryKey) || 0) + 1);
  }

  async getAnalytics(): Promise<SearchAnalytics> {
    const totalSearches = Array.from(this.analytics.values()).reduce((sum, count) => sum + count, 0);

    // Calculate top queries
    const topQueries = Array.from(this.analytics.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([query, count]) => {
        try {
          const parsed = JSON.parse(query);
          return { query: parsed.query, count };
        } catch {
          return { query: 'unknown', count };
        }
      });

    return {
      totalSearches,
      totalResults: this.index.size,
      averageResultsPerSearch: totalSearches > 0 ? this.index.size / totalSearches : 0,
      topQueries,
      topResults: [], // Would need to track result clicks
      noResultQueries: [], // Would need to track zero-result searches
      searchTypes: {}, // Would need to track search types
      dailyStats: [], // Would need to track daily stats
    };
  }

  async rebuildIndex(): Promise<void> {
    if (this.config.enableLogging) {
      console.log('Rebuilding search index...');
    }

    // Clear existing indexes
    this.index.clear();
    this.invertedIndex.clear();
    this.cache.clear();
    this.suggestions.clear();
    this.analytics.clear();

    // Re-index all documents (would need to fetch from content service)
    // This is a placeholder - in practice, you'd fetch documents from the content service
    const documents: SearchDocument[] = [];
    await this.indexDocuments(documents);

    if (this.config.enableLogging) {
      console.log('Search index rebuilt successfully');
    }
  }

  async deleteDocument(id: string): Promise<void> {
    const document = this.index.get(id);
    if (!document) {
      return;
    }

    // Remove from main index
    this.index.delete(id);

    // Remove from inverted index
    const searchableText = `${document.title} ${document.excerpt} ${document.content}`;
    const terms = this.tokenize(searchableText);
    const stemmedTerms = terms.map(term => this.stem(term));

    stemmedTerms.forEach(term => {
      const termDocs = this.invertedIndex.get(term);
      if (termDocs) {
        termDocs.delete(id);
        if (termDocs.size === 0) {
          this.invertedIndex.delete(term);
        }
      }
    });

    // Clear cache
    this.cache.clear();

    // Save index
    await this.saveIndex();
  }

  async clearIndex(): Promise<void> {
    this.index.clear();
    this.invertedIndex.clear();
    this.cache.clear();
    this.suggestions.clear();
    this.analytics.clear();

    await this.saveIndex();
  }

  async getIndexStats(): Promise<{
    totalDocuments: number;
    totalTerms: number;
    averageDocumentSize: number;
    lastUpdated: Date;
  }> {
    const totalDocuments = this.index.size;
    const totalTerms = this.invertedIndex.size;

    let totalSize = 0;
    this.index.forEach(doc => {
      totalSize += JSON.stringify(doc).length;
    });

    return {
      totalDocuments,
      totalTerms,
      averageDocumentSize: totalDocuments > 0 ? totalSize / totalDocuments : 0,
      lastUpdated: new Date(),
    };
  }

  destroy(): void {
    if (this.reindexTimer) {
      clearInterval(this.reindexTimer);
    }
  }
}