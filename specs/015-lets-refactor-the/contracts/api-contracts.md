# API Contracts: CLI Refactor and Documentation Overhaul

## Base API Structure

All API endpoints follow this standard structure:

### Base URL
```
/api/{version}/{module}/{endpoint}
```

### Response Format
```typescript
interface ApiResponse<T> {
  data: T;
  meta: {
    status: number;
    message: string;
    timestamp: Date;
    pagination?: PaginationInfo;
  };
  errors?: ApiError[];
}
```

### Error Format
```typescript
interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}
```

### Pagination
```typescript
interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
```

## Core API Endpoints

### Projects API

#### Create Project
**POST** `/api/v1/projects`

**Request Body**:
```typescript
interface CreateProjectRequest {
  name: string;
  description: string;
  template?: string;
  config?: Partial<ProjectConfig>;
}
```

**Response**:
```typescript
interface CreateProjectResponse {
  project: WebsiteProject;
  status: 'created' | 'exists';
}
```

#### Get Project
**GET** `/api/v1/projects/{id}`

**Response**:
```typescript
interface GetProjectResponse {
  project: WebsiteProject;
  modules: Module[];
}
```

#### Update Project
**PUT** `/api/v1/projects/{id}`

**Request Body**:
```typescript
interface UpdateProjectRequest {
  name?: string;
  description?: string;
  config?: Partial<ProjectConfig>;
}
```

#### Delete Project
**DELETE** `/api/v1/projects/{id}`

**Response**:
```typescript
interface DeleteProjectResponse {
  success: boolean;
  message: string;
}
```

### Modules API

#### Install Module
**POST** `/api/v1/projects/{projectId}/modules`

**Request Body**:
```typescript
interface InstallModuleRequest {
  moduleId: string;
  config?: ModuleConfig;
}
```

**Response**:
```typescript
interface InstallModuleResponse {
  module: Module;
  installed: boolean;
  changes: string[];
}
```

#### Uninstall Module
**DELETE** `/api/v1/projects/{projectId}/modules/{moduleId}`

**Response**:
```typescript
interface UninstallModuleResponse {
  success: boolean;
  removedFiles: string[];
  message: string;
}
```

#### Get Installed Modules
**GET** `/api/v1/projects/{projectId}/modules`

**Response**:
```typescript
interface GetModulesResponse {
  modules: Module[];
  available: Module[];
}
```

### Blog API

#### Get Blog Posts
**GET** `/api/v1/blog/posts`

**Query Parameters**:
```typescript
interface GetBlogPostsQuery {
  page?: number;
  limit?: number;
  category?: string;
  tags?: string[];
  featured?: boolean;
  search?: string;
  author?: string;
}
```

**Response**:
```typescript
interface GetBlogPostsResponse {
  posts: BlogPost[];
  pagination: PaginationInfo;
  filters: {
    categories: string[];
    tags: string[];
    authors: string[];
  };
}
```

#### Get Blog Post
**GET** `/api/v1/blog/posts/{slug}`

**Response**:
```typescript
interface GetBlogPostResponse {
  post: BlogPost;
  related: BlogPost[];
}
```

#### Create Blog Post
**POST** `/api/v1/blog/posts`

**Request Body**:
```typescript
interface CreateBlogPostRequest {
  title: string;
  content: string;
  excerpt?: string;
  author: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  image?: string;
  publishedAt?: Date;
}
```

#### Update Blog Post
**PUT** `/api/v1/blog/posts/{id}`

**Request Body**:
```typescript
interface UpdateBlogPostRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  category?: string;
  tags?: string[];
  featured?: boolean;
  image?: string;
  status?: PostStatus;
}
```

#### Delete Blog Post
**DELETE** `/api/v1/blog/posts/{id}`

### Case Studies API

#### Get Case Studies
**GET** `/api/v1/case-studies`

**Query Parameters**:
```typescript
interface GetCaseStudiesQuery {
  page?: number;
  limit?: number;
  industry?: string;
  featured?: boolean;
  technologies?: string[];
  search?: string;
}
```

**Response**:
```typescript
interface GetCaseStudiesResponse {
  caseStudies: CaseStudy[];
  pagination: PaginationInfo;
  filters: {
    industries: string[];
    technologies: string[];
  };
}
```

#### Get Case Study
**GET** `/api/v1/case-studies/{slug}`

**Response**:
```typescript
interface GetCaseStudyResponse {
  caseStudy: CaseStudy;
  related: CaseStudy[];
}
```

### Projects API (Portfolio)

#### Get Projects
**GET** `/api/v1/projects/portfolio`

**Query Parameters**:
```typescript
interface GetPortfolioProjectsQuery {
  page?: number;
  limit?: number;
  technologies?: string[];
  status?: ProjectStatus;
  featured?: boolean;
  search?: string;
}
```

**Response**:
```typescript
interface GetPortfolioProjectsResponse {
  projects: Project[];
  pagination: PaginationInfo;
  filters: {
    technologies: string[];
    statuses: ProjectStatus[];
  };
}
```

### Testimonials API

#### Get Testimonials
**GET** `/api/v1/testimonials`

**Query Parameters**:
```typescript
interface GetTestimonialsQuery {
  page?: number;
  limit?: number;
  featured?: boolean;
  rating?: number;
  approved?: boolean;
  client?: string;
}
```

**Response**:
```typescript
interface GetTestimonialsResponse {
  testimonials: Testimonial[];
  pagination: PaginationInfo;
}
```

### Team API

#### Get Team Members
**GET** `/api/v1/team`

**Query Parameters**:
```typescript
interface GetTeamQuery {
  department?: string;
  manager?: string;
  search?: string;
  order?: 'name' | 'role' | 'department';
}
```

**Response**:
```typescript
interface GetTeamResponse {
  members: TeamMember[];
  departments: string[];
  managers: TeamMember[];
}
```

#### Get Team Member
**GET** `/api/v1/team/{id}`

**Response**:
```typescript
interface GetTeamMemberResponse {
  member: TeamMember;
  reports: TeamMember[];
}
```

### Services API

#### Get Services
**GET** `/api/v1/services`

**Query Parameters**:
```typescript
interface GetServicesQuery {
  featured?: boolean;
  category?: string;
}
```

**Response**:
```typescript
interface GetServicesResponse {
  services: Service[];
  categories: string[];
}
```

### FAQ API

#### Get FAQ Items
**GET** `/api/v1/faq`

**Query Parameters**:
```typescript
interface GetFaqQuery {
  category?: string;
  search?: string;
}
```

**Response**:
```typescript
interface GetFaqResponse {
  items: FAQItem[];
  categories: string[];
}
```

### Navigation API

#### Get Navigation
**GET** `/api/v1/navigation/{type}`

**Parameters**:
- `type`: 'header' | 'footer' | 'mobile'

**Response**:
```typescript
interface GetNavigationResponse {
  navigation: NavigationItem[];
  type: string;
}
```

### Config API

#### Get Config
**GET** `/api/v1/config`

**Response**:
```typescript
interface GetConfigResponse {
  config: ProjectConfig;
  theme: ThemeConfig;
  seo: SeoConfig;
}
```

#### Update Config
**PUT** `/api/v1/config`

**Request Body**:
```typescript
interface UpdateConfigRequest {
  config?: Partial<ProjectConfig>;
  theme?: Partial<ThemeConfig>;
  seo?: Partial<SeoConfig>;
}
```

### Search API

#### Global Search
**GET** `/api/v1/search`

**Query Parameters**:
```typescript
interface SearchQuery {
  q: string;
  type?: 'blog' | 'case-studies' | 'projects' | 'services' | 'team';
  limit?: number;
}
```

**Response**:
```typescript
interface SearchResponse {
  results: {
    blog: BlogPost[];
    caseStudies: CaseStudy[];
    projects: Project[];
    services: Service[];
    team: TeamMember[];
  };
  total: number;
  query: string;
}
```

### RSS Feed API

#### Blog RSS Feed
**GET** `/api/v1/rss/blog`

**Response**: XML RSS feed

#### Case Studies RSS Feed
**GET** `/api/v1/rss/case-studies`

**Response**: XML RSS feed

#### Projects RSS Feed
**GET** `/api/v1/rss/projects`

**Response**: XML RSS feed

## Helper Functions API

### Data Helpers

#### Get Featured Content
**GET** `/api/v1/helpers/featured`

**Query Parameters**:
```typescript
interface GetFeaturedQuery {
  type: 'blog' | 'case-studies' | 'projects' | 'testimonials';
  limit?: number;
}
```

**Response**:
```typescript
interface GetFeaturedResponse {
  items: (BlogPost | CaseStudy | Project | Testimonial)[];
  type: string;
}
```

#### Get Recent Content
**GET** `/api/v1/helpers/recent`

**Query Parameters**:
```typescript
interface GetRecentQuery {
  type: 'blog' | 'case-studies' | 'projects';
  limit?: number;
  category?: string;
}
```

**Response**:
```typescript
interface GetRecentResponse {
  items: (BlogPost | CaseStudy | Project)[];
  type: string;
}
```

#### Get Content by Category
**GET** `/api/v1/helpers/category/{category}`

**Query Parameters**:
```typescript
interface GetByCategoryQuery {
  type: 'blog' | 'case-studies' | 'projects';
  limit?: number;
}
```

**Response**:
```typescript
interface GetByCategoryResponse {
  items: (BlogPost | CaseStudy | Project)[];
  category: string;
  type: string;
}
```

### Statistics API

#### Get Content Statistics
**GET** `/api/v1/stats/content`

**Response**:
```typescript
interface ContentStatsResponse {
  blog: {
    total: number;
    published: number;
    drafts: number;
    featured: number;
  };
  caseStudies: {
    total: number;
    published: number;
    featured: number;
  };
  projects: {
    total: number;
    completed: number;
    inProgress: number;
    featured: number;
  };
  testimonials: {
    total: number;
    approved: number;
    featured: number;
  };
}
```

## Error Codes

### Common Error Codes
- `VALIDATION_ERROR`: Invalid request data
- `NOT_FOUND`: Resource not found
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `CONFLICT`: Resource already exists
- `INTERNAL_ERROR`: Server error

### Module-Specific Error Codes
- `MODULE_NOT_FOUND`: Specified module not found
- `MODULE_ALREADY_INSTALLED`: Module already installed
- `MODULE_DEPENDENCY_MISSING`: Required module not installed
- `MODULE_INCOMPATIBLE`: Module incompatible with current setup

### Content-Specific Error Codes
- `CONTENT_NOT_FOUND`: Content item not found
- `CONTENT_ALREADY_EXISTS`: Content already exists
- `CONTENT_VALIDATION_FAILED`: Content validation failed
- `CONTENT_PUBLISHING_FAILED`: Failed to publish content

## Rate Limiting

All API endpoints are subject to rate limiting:
- **Standard limit**: 100 requests per minute
- **Authenticated users**: 1000 requests per minute
- **Burst limit**: 200 requests per minute

Headers included in responses:
- `X-RateLimit-Limit`: Request limit per minute
- `X-RateLimit-Remaining`: Remaining requests
- `X-RateLimit-Reset`: Reset time (Unix timestamp)