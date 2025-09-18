/**
 * Testimonials data and configuration
 */

export interface Testimonial {
	id: string;
	name: string;
	role: string;
	company: string;
	content: string;
	rating: number;
	avatar?: string;
	website?: string;
	linkedin?: string;
	twitter?: string;
	github?: string;
	location?: string;
	companyLogo?: string;
	verified: boolean;
	featured: boolean;
	date?: string;
	tags?: string[];
	project?: string;
	industry?: string;
	companySize?: string;
	createdAt: string;
	updatedAt: string;
}

export interface TestimonialCategory {
	id: string;
	name: string;
	description: string;
	icon?: string;
	testimonials: Testimonial[];
	order?: number;
	color?: string;
}

export interface TestimonialStats {
	total: number;
	averageRating: number;
	ratingDistribution: {
		5: number;
		4: number;
		3: number;
		2: number;
		1: number;
	};
	verifiedCount: number;
	featuredCount: number;
	byIndustry: Record<string, number>;
	byCompanySize: Record<string, number>;
}

export interface TestimonialDisplay {
	id: string;
	name: string;
	type: 'grid' | 'carousel' | 'list' | 'masonry';
	columns?: number;
	autoplay?: boolean;
	interval?: number;
	showRating?: boolean;
	showCompany?: boolean;
	showAvatar?: boolean;
	showDate?: boolean;
	maxItems?: number;
	filterBy?: {
		industry?: string[];
		rating?: number[];
		verified?: boolean;
		featured?: boolean;
	};
	sortBy?: 'date' | 'rating' | 'name' | 'random';
	sortOrder?: 'asc' | 'desc';
}

export interface TestimonialConfig {
	categories: TestimonialCategory[];
	displays: TestimonialDisplay[];
	stats: TestimonialStats;
	settings: {
		moderation: {
			enabled: boolean;
			requireApproval: boolean;
			autoSpamFilter: boolean;
		};
		widget: {
			enabled: boolean;
			themes: string[];
			customizable: boolean;
		};
		notifications: {
			newTestimonial: boolean;
			weeklySummary: boolean;
		};
	};
}

/**
 * Testimonials configuration
 */
export const testimonialsConfig: TestimonialConfig = {
	categories: [
		{
			id: 'client-success',
			name: 'Client Success Stories',
			description: 'Success stories from our satisfied clients',
			icon: 'Star',
			color: '#10B981',
			order: 1,
			testimonials: [
				{
					id: 'testimonial-001',
					name: 'Sarah Johnson',
					role: 'CEO',
					company: 'TechCorp Inc.',
					content: 'WebKit has completely transformed our development workflow. The component library and CLI tools have helped us deliver projects 50% faster while maintaining high quality standards.',
					rating: 5,
					avatar: '/avatars/sarah-johnson.jpg',
					website: 'https://techcorp.com',
					linkedin: 'https://linkedin.com/in/sarah-johnson',
					location: 'San Francisco, CA',
					companyLogo: '/logos/techcorp.png',
					verified: true,
					featured: true,
					date: '2024-01-15',
					tags: ['productivity', 'quality', 'speed'],
					project: 'E-commerce Platform Redesign',
					industry: 'Technology',
					companySize: '50-200',
					createdAt: '2024-01-15T10:00:00Z',
					updatedAt: '2024-01-15T10:00:00Z'
				},
				{
					id: 'testimonial-002',
					name: 'Michael Chen',
					role: 'Lead Developer',
					company: 'StartupXYZ',
					content: 'As a startup, we needed to move fast without sacrificing quality. WebKit\'s SvelteKit integration and component library allowed us to build a professional application in record time.',
					rating: 5,
					avatar: '/avatars/michael-chen.jpg',
					website: 'https://startupxyz.com',
					github: 'https://github.com/michaelchen',
					location: 'New York, NY',
					companyLogo: '/logos/startupxyz.png',
					verified: true,
					featured: true,
					date: '2024-01-10',
					tags: ['startup', 'speed', 'professional'],
					project: 'SaaS Application',
					industry: 'Software',
					companySize: '1-10',
					createdAt: '2024-01-10T14:30:00Z',
					updatedAt: '2024-01-10T14:30:00Z'
				},
				{
					id: 'testimonial-003',
					name: 'Emily Rodriguez',
					role: 'Marketing Director',
					company: 'CreativeAgency',
					content: 'The design system and UI components are exceptional. We can create beautiful, consistent interfaces that our clients love. The accessibility features are also top-notch.',
					rating: 4,
					avatar: '/avatars/emily-rodriguez.jpg',
					website: 'https://creativeagency.com',
					linkedin: 'https://linkedin.com/in/emily-rodriguez',
					location: 'Los Angeles, CA',
					companyLogo: '/logos/creativeagency.png',
					verified: true,
					featured: false,
					date: '2024-01-05',
					tags: ['design', 'ui', 'accessibility'],
					project: 'Agency Website Redesign',
					industry: 'Marketing',
					companySize: '11-50',
					createdAt: '2024-01-05T09:15:00Z',
					updatedAt: '2024-01-05T09:15:00Z'
				}
			]
		},
		{
			id: 'developer-feedback',
			name: 'Developer Feedback',
			description: 'What developers are saying about WebKit',
			icon: 'Code',
			color: '#8B5CF6',
			order: 2,
			testimonials: [
				{
					id: 'testimonial-004',
					name: 'Alex Thompson',
					role: 'Senior Full Stack Developer',
					company: 'DevCorp',
					content: 'The TypeScript integration and hot reload features have significantly improved our development experience. WebKit handles all the complex configuration so we can focus on building features.',
					rating: 5,
					avatar: '/avatars/alex-thompson.jpg',
					github: 'https://github.com/alexthompson',
					twitter: 'https://twitter.com/alexthompson',
					location: 'Austin, TX',
					companyLogo: '/logos/devcorp.png',
					verified: true,
					featured: false,
					date: '2023-12-20',
					tags: ['typescript', 'development', 'dx'],
					project: 'Internal Tools Platform',
					industry: 'Technology',
					companySize: '200-500',
					createdAt: '2023-12-20T16:45:00Z',
					updatedAt: '2023-12-20T16:45:00Z'
				},
				{
					id: 'testimonial-005',
					name: 'Lisa Wang',
					role: 'Frontend Architect',
					company: 'EnterpriseSolutions',
					content: 'We\'ve standardized our entire frontend stack on WebKit. The component library has improved our team\'s productivity and code consistency across all projects.',
					rating: 5,
					avatar: '/avatars/lisa-wang.jpg',
					linkedin: 'https://linkedin.com/in/lisa-wang',
					location: 'Seattle, WA',
					companyLogo: '/logos/enterprise-solutions.png',
					verified: true,
					featured: true,
					date: '2023-12-15',
					tags: ['architecture', 'standardization', 'productivity'],
					project: 'Enterprise Dashboard',
					industry: 'Enterprise Software',
					companySize: '500+',
					createdAt: '2023-12-15T11:20:00Z',
					updatedAt: '2023-12-15T11:20:00Z'
				}
			]
		}
	],

	displays: [
		{
			id: 'featured-carousel',
			name: 'Featured Testimonials Carousel',
			type: 'carousel',
			autoplay: true,
			interval: 5000,
			showRating: true,
			showCompany: true,
			showAvatar: true,
			filterBy: {
				featured: true
			},
			sortBy: 'rating',
			sortOrder: 'desc'
		},
		{
			id: 'all-testimonials-grid',
			name: 'All Testimonials Grid',
			type: 'grid',
			columns: 3,
			showRating: true,
			showCompany: true,
			showAvatar: true,
			showDate: true,
			sortBy: 'date',
			sortOrder: 'desc'
		},
		{
			id: 'industry-specific',
			name: 'Industry Specific',
			type: 'grid',
			columns: 2,
			showRating: true,
			showCompany: true,
			showAvatar: true,
			filterBy: {
				industry: ['Technology', 'Software']
			}
		}
	],

	stats: {
		total: 5,
		averageRating: 4.8,
		ratingDistribution: {
			5: 4,
			4: 1,
			3: 0,
			2: 0,
			1: 0
		},
		verifiedCount: 5,
		featuredCount: 3,
		byIndustry: {
			Technology: 3,
			Marketing: 1,
			Enterprise: 1
		},
		byCompanySize: {
			'1-10': 1,
			'11-50': 1,
			'50-200': 1,
			'200-500': 1,
			'500+': 1
		}
	},

	settings: {
		moderation: {
			enabled: true,
			requireApproval: true,
			autoSpamFilter: true
		},
		widget: {
			enabled: true,
			themes: ['light', 'dark', 'auto'],
			customizable: true
		},
		notifications: {
			newTestimonial: true,
			weeklySummary: false
		}
	}
};

/**
 * Helper functions for testimonials
 */
export class TestimonialHelper {
	/**
	 * Get testimonials by category
	 */
	static getByCategory(categories: TestimonialCategory[], categoryId: string): Testimonial[] {
		const category = categories.find(cat => cat.id === categoryId);
		return category?.testimonials || [];
	}

	/**
	 * Get featured testimonials
	 */
	static getFeatured(categories: TestimonialCategory[]): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.featured);
	}

	/**
	 * Get verified testimonials
	 */
	static getVerified(categories: TestimonialCategory[]): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.verified);
	}

	/**
	 * Get testimonials by rating
	 */
	static getByRating(categories: TestimonialCategory[], rating: number): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.rating === rating);
	}

	/**
	 * Get testimonials by tags
	 */
	static getByTags(categories: TestimonialCategory[], tags: string[]): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.tags?.some(tag => tags.includes(tag)));
	}

	/**
	 * Get testimonials by industry
	 */
	static getByIndustry(categories: TestimonialCategory[], industry: string): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.industry === industry);
	}

	/**
	 * Get testimonials by company size
	 */
	static getByCompanySize(categories: TestimonialCategory[], companySize: string): Testimonial[] {
		return categories
			.flatMap(cat => cat.testimonials)
			.filter(testimonial => testimonial.companySize === companySize);
	}

	/**
	 * Calculate average rating
	 */
	static calculateAverageRating(testimonials: Testimonial[]): number {
		if (testimonials.length === 0) return 0;
		const sum = testimonials.reduce((acc, testimonial) => acc + testimonial.rating, 0);
		return Math.round((sum / testimonials.length) * 10) / 10;
	}

	/**
	 * Get rating distribution
	 */
	static getRatingDistribution(testimonials: Testimonial[]): Record<number, number> {
		const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
		testimonials.forEach(testimonial => {
			distribution[testimonial.rating as keyof typeof distribution]++;
		});
		return distribution;
	}

	/**
	 * Sort testimonials by date
	 */
	static sortByDate(testimonials: Testimonial[], order: 'asc' | 'desc' = 'desc'): Testimonial[] {
		return [...testimonials].sort((a, b) => {
			const dateA = new Date(a.date || a.createdAt);
			const dateB = new Date(b.date || b.createdAt);
			return order === 'desc' ? dateB.getTime() - dateA.getTime() : dateA.getTime() - dateB.getTime();
		});
	}

	/**
	 * Sort testimonials by rating
	 */
	static sortByRating(testimonials: Testimonial[], order: 'asc' | 'desc' = 'desc'): Testimonial[] {
		return [...testimonials].sort((a, b) => {
			return order === 'desc' ? b.rating - a.rating : a.rating - b.rating;
		});
	}

	/**
	 * Get random testimonials
	 */
	static getRandom(testimonials: Testimonial[], count: number): Testimonial[] {
		const shuffled = [...testimonials].sort(() => 0.5 - Math.random());
		return shuffled.slice(0, count);
	}

	/**
	 * Filter testimonials based on display configuration
	 */
	static filterForDisplay(testimonials: Testimonial[], display: TestimonialDisplay): Testimonial[] {
		let filtered = [...testimonials];

		// Apply filters
		if (display.filterBy) {
			if (display.filterBy.industry && display.filterBy.industry.length > 0) {
				filtered = filtered.filter(t => display.filterBy.industry?.includes(t.industry || ''));
			}
			if (display.filterBy.rating && display.filterBy.rating.length > 0) {
				filtered = filtered.filter(t => display.filterBy.rating?.includes(t.rating));
			}
			if (display.filterBy.verified !== undefined) {
				filtered = filtered.filter(t => t.verified === display.filterBy.verified);
			}
			if (display.filterBy.featured !== undefined) {
				filtered = filtered.filter(t => t.featured === display.filterBy.featured);
			}
		}

		// Apply sorting
		if (display.sortBy) {
			switch (display.sortBy) {
				case 'date':
					filtered = this.sortByDate(filtered, display.sortOrder);
					break;
				case 'rating':
					filtered = this.sortByRating(filtered, display.sortOrder);
					break;
				case 'name':
					filtered.sort((a, b) => a.name.localeCompare(b.name));
					break;
				case 'random':
					filtered = this.getRandom(filtered, filtered.length);
					break;
			}
		}

		// Apply max items limit
		if (display.maxItems) {
			filtered = filtered.slice(0, display.maxItems);
		}

		return filtered;
	}
}

/**
 * Testimonials hooks and utilities
 */
export const useTestimonials = () => {
	return {
		config: testimonialsConfig,
		helper: TestimonialHelper,
		getCategories: () => testimonialsConfig.categories,
		getAllTestimonials: () => testimonialsConfig.categories.flatMap(cat => cat.testimonials),
		getFeatured: () => TestimonialHelper.getFeatured(testimonialsConfig.categories),
		getVerified: () => TestimonialHelper.getVerified(testimonialsConfig.categories),
		getStats: () => testimonialsConfig.stats,
		getDisplay: (displayId: string) => testimonialsConfig.displays.find(d => d.id === displayId),
		filterForDisplay: (display: TestimonialDisplay) => TestimonialHelper.filterForDisplay(
			testimonialsConfig.categories.flatMap(cat => cat.testimonials),
			display
		)
	};
};

/**
 * Default export
 */
export default testimonialsConfig;