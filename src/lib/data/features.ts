/**
 * Features data and configuration
 */

export interface Feature {
	id: string;
	name: string;
	description: string;
	icon?: string;
	category: 'core' | 'development' | 'deployment' | 'testing' | 'performance' | 'accessibility' | 'integration';
	status: 'available' | 'beta' | 'coming-soon' | 'deprecated';
	tags?: string[];
	benefits?: string[];
	useCases?: string[];
	requirements?: string[];
	dependencies?: string[];
	compatibility?: string[];
	documentation?: {
		url?: string;
		examples?: string[];
		tutorials?: string[];
	};
	metrics?: {
		adoption?: number;
		satisfaction?: number;
		performance?: number;
		reliability?: number;
	};
	pricing?: {
		tier: 'free' | 'basic' | 'pro' | 'enterprise';
		included?: boolean;
		additionalCost?: number;
	};
	order?: number;
	isNew?: boolean;
	isPopular?: boolean;
	isRecommended?: boolean;
}

export interface FeatureCategory {
	id: string;
	name: string;
	description: string;
	icon?: string;
	features: Feature[];
	order?: number;
	color?: string;
}

export interface FeatureComparison {
	features: string[];
	tiers: {
		name: string;
		price: string;
		features: Record<string, 'included' | 'partial' | 'not-included' | 'addon'>;
		description?: string;
		popular?: boolean;
		recommended?: string[];
	}[];
}

export interface FeatureRoadmap {
	id: string;
	title: string;
	description: string;
	status: 'planned' | 'in-progress' | 'completed' | 'delayed';
	quarter: string;
	features: Feature[];
	estimatedCompletion?: string;
	progress?: number;
	dependencies?: string[];
}

/**
 * Features configuration
 */
export const featuresConfig: {
	categories: FeatureCategory[];
	comparison: FeatureComparison;
	roadmap: FeatureRoadmap[];
} = {
	categories: [
		{
			id: 'core-features',
			name: 'Core Features',
			description: 'Essential features for every WebKit project',
			icon: 'Star',
			color: '#3B82F6',
			order: 1,
			features: [
				{
					id: 'sveltekit-integration',
					name: 'SvelteKit Integration',
					description: 'Full integration with SvelteKit for modern web applications',
					icon: 'Zap',
					category: 'core',
					status: 'available',
					tags: ['framework', 'ssr', 'modern'],
					benefits: [
						'Server-side rendering',
						'File-based routing',
						'TypeScript support',
						'Optimized builds'
					],
					useCases: [
						'Websites and web applications',
						'Progressive Web Apps',
						'E-commerce platforms'
					],
					requirements: ['Node.js 16+', 'Bun package manager'],
					compatibility: ['SvelteKit 2.0+', 'Svelte 4.0+'],
					documentation: {
						url: '/docs/sveltekit-integration',
						examples: ['Basic setup', 'Advanced routing', 'API routes'],
						tutorials: ['Getting Started', 'Deployment Guide']
					},
					metrics: {
						adoption: 98,
						satisfaction: 4.8,
						performance: 95,
						reliability: 99
					},
					pricing: {
						tier: 'free',
						included: true
					},
					order: 1,
					isPopular: true,
					isRecommended: true
				},
				{
					id: 'tailwind-daisyui',
					name: 'Tailwind CSS + Daisy UI',
					description: 'Modern CSS framework with beautiful UI components',
					icon: 'Palette',
					category: 'core',
					status: 'available',
					tags: ['styling', 'ui', 'design-system'],
					benefits: [
						'Utility-first CSS',
						'Pre-built components',
						'Dark mode support',
						'Customizable themes'
					],
					useCases: [
						'Rapid UI development',
						'Design system implementation',
						'Responsive web design'
					],
					requirements: ['Tailwind CSS 3.0+', 'Daisy UI 4.0+'],
					compatibility: ['All modern browsers'],
					documentation: {
						url: '/docs/styling',
						examples: ['Component library', 'Custom themes', 'Responsive design'],
						tutorials: ['Tailwind Basics', 'Daisy UI Components']
					},
					metrics: {
						adoption: 95,
						satisfaction: 4.7,
						performance: 92,
						reliability: 98
					},
					pricing: {
						tier: 'free',
						included: true
					},
					order: 2,
					isPopular: true
				}
			]
		},
		{
			id: 'development-features',
			name: 'Development',
			description: 'Tools and features for efficient development workflow',
			icon: 'Code',
			color: '#10B981',
			order: 2,
			features: [
				{
					id: 'hot-reload',
					name: 'Hot Reload',
					description: 'Instant code changes without page refresh',
					icon: 'RefreshCw',
					category: 'development',
					status: 'available',
					tags: ['development', 'productivity', 'hmr'],
					benefits: [
						'Instant feedback',
						'Preserved application state',
						'Faster development cycle',
						'Improved developer experience'
					],
					metrics: {
						adoption: 100,
						satisfaction: 4.9,
						performance: 98,
						reliability: 99
					},
					pricing: {
						tier: 'free',
						included: true
					},
					order: 1,
					isPopular: true
				},
				{
					id: 'typescript-support',
					name: 'TypeScript Support',
					description: 'Full TypeScript integration with type safety',
					icon: 'Type',
					category: 'development',
					status: 'available',
					tags: ['typescript', 'types', 'safety'],
					benefits: [
						'Type safety',
						'Better IDE support',
						'Reduced runtime errors',
						'Improved code maintainability'
					],
					metrics: {
						adoption: 92,
						satisfaction: 4.6,
						performance: 90,
						reliability: 98
					},
					pricing: {
						tier: 'free',
						included: true
					},
					order: 2,
					isRecommended: true
				}
			]
		},
		{
			id: 'testing-features',
			name: 'Testing',
			description: 'Comprehensive testing tools and frameworks',
			icon: 'CheckCircle',
			color: '#8B5CF6',
			order: 3,
			features: [
				{
					id: 'vitest-integration',
					name: 'Vitest Integration',
					description: 'Modern testing framework with Vite integration',
					icon: 'FlaskConical',
					category: 'testing',
					status: 'available',
					tags: ['testing', 'vitest', 'unit-tests'],
					benefits: [
						'Fast test execution',
						'Watch mode',
						'Coverage reports',
						'UI testing support'
					],
					metrics: {
						adoption: 88,
						satisfaction: 4.5,
						performance: 94,
						reliability: 97
					},
					pricing: {
						tier: 'free',
						included: true
					},
					order: 1
				}
			]
		}
	],

	comparison: {
		features: ['sveltekit-integration', 'tailwind-daisyui', 'hot-reload', 'typescript-support', 'vitest-integration'],
		tiers: [
			{
				name: 'Starter',
				price: 'Free',
				features: {
					'sveltekit-integration': 'included',
					'tailwind-daisyui': 'included',
					'hot-reload': 'included',
					'typescript-support': 'included',
					'vitest-integration': 'included'
				},
				description: 'Perfect for personal projects and small websites'
			},
			{
				name: 'Professional',
				price: '$29/month',
				features: {
					'sveltekit-integration': 'included',
					'tailwind-daisyui': 'included',
					'hot-reload': 'included',
					'typescript-support': 'included',
					'vitest-integration': 'included'
				},
				description: 'For professional developers and agencies',
				popular: true
			},
			{
				name: 'Enterprise',
				price: 'Custom',
				features: {
					'sveltekit-integration': 'included',
					'tailwind-daisyui': 'included',
					'hot-reload': 'included',
					'typescript-support': 'included',
					'vitest-integration': 'included'
				},
				description: 'For large teams and enterprise projects',
				recommended: ['Large teams', 'Enterprise projects', 'High-traffic applications']
			}
		]
	},

	roadmap: [
		{
			id: 'q1-2024',
			title: 'Q1 2024: Foundation & Core Features',
			description: 'Building the foundation and essential features',
			status: 'completed',
			quarter: 'Q1 2024',
			progress: 100,
			features: [
				{
					id: 'initial-release',
					name: 'Initial Release',
					description: 'First public release of WebKit CLI',
					category: 'core',
					status: 'available',
					order: 1
				}
			]
		},
		{
			id: 'q2-2024',
			title: 'Q2 2024: Enhanced Developer Experience',
			description: 'Improving developer tools and workflow',
			status: 'in-progress',
			quarter: 'Q2 2024',
			progress: 75,
			features: [
				{
					id: 'dev-tools',
					name: 'Enhanced Dev Tools',
					description: 'Better debugging and development tools',
					category: 'development',
					status: 'beta',
					order: 1
				}
			]
		},
		{
			id: 'q3-2024',
			title: 'Q3 2024: Performance & Optimization',
			description: 'Focus on performance improvements and optimizations',
			status: 'planned',
			quarter: 'Q3 2024',
			progress: 0,
			estimatedCompletion: '2024-09-30',
			features: [
				{
					id: 'perf-optimizations',
					name: 'Performance Optimizations',
					description: 'Build and runtime performance improvements',
					category: 'performance',
					status: 'coming-soon',
					order: 1
				}
			]
		}
	]
};

/**
 * Helper functions for features
 */
export class FeatureHelper {
	/**
	 * Get features by category
	 */
	static getByCategory(categories: FeatureCategory[], categoryId: string): Feature[] {
		const category = categories.find(cat => cat.id === categoryId);
		return category?.features || [];
	}

	/**
	 * Get features by status
	 */
	static getByStatus(categories: FeatureCategory[], status: string): Feature[] {
		return categories.flatMap(cat => cat.features).filter(feature => feature.status === status);
	}

	/**
	 * Get features by tags
	 */
	static getByTags(categories: FeatureCategory[], tags: string[]): Feature[] {
		return categories
			.flatMap(cat => cat.features)
			.filter(feature => feature.tags?.some(tag => tags.includes(tag)));
	}

	/**
	 * Get popular features
	 */
	static getPopular(categories: FeatureCategory[]): Feature[] {
		return categories
			.flatMap(cat => cat.features)
			.filter(feature => feature.isPopular);
	}

	/**
	 * Get recommended features
	 */
	static getRecommended(categories: FeatureCategory[]): Feature[] {
		return categories
			.flatMap(cat => cat.features)
			.filter(feature => feature.isRecommended);
	}

	/**
	 * Get new features
	 */
	static getNew(categories: FeatureCategory[]): Feature[] {
		return categories
			.flatMap(cat => cat.features)
			.filter(feature => feature.isNew);
	}

	/**
	 * Get features by pricing tier
	 */
	static getByTier(categories: FeatureCategory[], tier: string): Feature[] {
		return categories
			.flatMap(cat => cat.features)
			.filter(feature => feature.pricing?.tier === tier);
	}

	/**
	 * Sort features by order
	 */
	static sortByOrder(features: Feature[]): Feature[] {
		return [...features].sort((a, b) => (a.order || 0) - (b.order || 0));
	}

	/**
	 * Sort categories by order
	 */
	static sortCategoriesByOrder(categories: FeatureCategory[]): FeatureCategory[] {
		return [...categories].sort((a, b) => (a.order || 0) - (b.order || 0));
	}
}

/**
 * Features hooks and utilities
 */
export const useFeatures = () => {
	return {
		config: featuresConfig,
		helper: FeatureHelper,
		getCategories: () => FeatureHelper.sortCategoriesByOrder(featuresConfig.categories),
		getFeatures: () => featuresConfig.categories.flatMap(cat => cat.features),
		getComparison: () => featuresConfig.comparison,
		getRoadmap: () => featuresConfig.roadmap,
		getByCategory: (categoryId: string) => FeatureHelper.getByCategory(featuresConfig.categories, categoryId),
		getByStatus: (status: string) => FeatureHelper.getByStatus(featuresConfig.categories, status),
		getPopular: () => FeatureHelper.getPopular(featuresConfig.categories),
		getRecommended: () => FeatureHelper.getRecommended(featuresConfig.categories)
	};
};

/**
 * Default export
 */
export default featuresConfig;