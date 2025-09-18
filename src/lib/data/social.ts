/**
 * Social media data and configuration
 */

export interface SocialLink {
	id: string;
	platform: string;
	url: string;
	icon?: string;
	username?: string;
	followerCount?: number;
	isVerified?: boolean;
	color?: string;
	isActive: boolean;
	order?: number;
	target?: '_blank' | '_self';
	rel?: string;
	description?: string;
	category?: 'social' | 'professional' | 'content' | 'communication';
}

export interface SocialProfile {
	id: string;
	platform: string;
	username: string;
	displayName?: string;
	bio?: string;
	website?: string;
	location?: string;
	followers: number;
	following: number;
	posts?: number;
	joinDate?: string;
	isVerified: boolean;
	isBusiness: boolean;
	profileImage?: string;
	coverImage?: string;
	links: SocialLink[];
	stats: {
		engagementRate?: number;
		avgLikes?: number;
		avgComments?: number;
		avgShares?: number;
	};
}

export interface SocialConfig {
	profiles: SocialProfile[];
	links: SocialLink[];
	sharing: {
		enabled: boolean;
		platforms: string[];
		defaultMessage?: string;
		defaultHashtags?: string[];
		defaultImage?: string;
	};
	feeds: {
		enabled: boolean;
		platforms: string[];
		maxItems?: number;
		cacheTime?: number;
	};
	analytics: {
		enabled: boolean;
		trackingId?: string;
		customEvents?: string[];
	};
}

/**
 * Social media platform configurations
 */
export const socialPlatforms = {
	twitter: {
		name: 'Twitter',
		icon: 'Twitter',
		color: '#1DA1F2',
		baseUrl: 'https://twitter.com',
		shareUrl: 'https://twitter.com/intent/tweet'
	},
	facebook: {
		name: 'Facebook',
		icon: 'Facebook',
		color: '#4267B2',
		baseUrl: 'https://facebook.com',
		shareUrl: 'https://facebook.com/sharer/sharer.php'
	},
	instagram: {
		name: 'Instagram',
		icon: 'Instagram',
		color: '#E4405F',
		baseUrl: 'https://instagram.com',
		shareUrl: ''
	},
	linkedin: {
		name: 'LinkedIn',
		icon: 'Linkedin',
		color: '#0077B5',
		baseUrl: 'https://linkedin.com',
		shareUrl: 'https://linkedin.com/sharing/share-offsite/'
	},
	github: {
		name: 'GitHub',
		icon: 'Github',
		color: '#333',
		baseUrl: 'https://github.com',
		shareUrl: ''
	},
	youtube: {
		name: 'YouTube',
		icon: 'Youtube',
		color: '#FF0000',
		baseUrl: 'https://youtube.com',
		shareUrl: ''
	},
	discord: {
		name: 'Discord',
		icon: 'MessageCircle',
		color: '#5865F2',
		baseUrl: 'https://discord.gg',
		shareUrl: ''
	},
	telegram: {
		name: 'Telegram',
		icon: 'Send',
		color: '#0088CC',
		baseUrl: 'https://t.me',
		shareUrl: ''
	}
};

/**
 * Main social media configuration
 */
export const socialConfig: SocialConfig = {
	profiles: [
		{
			id: 'twitter-profile',
			platform: 'twitter',
			username: 'webkitdev',
			displayName: 'WebKit Dev',
			bio: 'Building modern web applications with SvelteKit and Daisy UI',
			website: 'https://webkit.dev',
			location: 'San Francisco, CA',
			followers: 2500,
			following: 450,
			posts: 320,
			joinDate: '2023-01-15',
			isVerified: true,
			isBusiness: true,
			stats: {
				engagementRate: 3.5,
				avgLikes: 45,
				avgComments: 8,
				avgShares: 12
			},
			links: [
				{
					id: 'twitter-main',
					platform: 'twitter',
					url: 'https://twitter.com/webkitdev',
					icon: 'Twitter',
					username: 'webkitdev',
					followerCount: 2500,
					isVerified: true,
					color: '#1DA1F2',
					isActive: true,
					order: 1,
					target: '_blank',
					category: 'social'
				}
			]
		},
		{
			id: 'github-profile',
			platform: 'github',
			username: 'webkit',
			displayName: 'WebKit',
			bio: 'Modern web development toolkit',
			website: 'https://webkit.dev',
			followers: 8500,
			following: 120,
			posts: 150,
			joinDate: '2022-06-01',
			isVerified: false,
			isBusiness: false,
			stats: {
				engagementRate: 2.8,
				avgLikes: 25,
				avgComments: 5,
				avgShares: 8
			},
			links: [
				{
					id: 'github-main',
					platform: 'github',
					url: 'https://github.com/webkit',
					icon: 'Github',
					username: 'webkit',
					followerCount: 8500,
					color: '#333',
					isActive: true,
					order: 2,
					target: '_blank',
					category: 'professional'
				}
			]
		}
	],

	links: [
		{
			id: 'twitter-main',
			platform: 'twitter',
			url: 'https://twitter.com/webkitdev',
			icon: 'Twitter',
			username: 'webkitdev',
			followerCount: 2500,
			isVerified: true,
			color: '#1DA1F2',
			isActive: true,
			order: 1,
			target: '_blank',
			description: 'Follow us on Twitter for updates and announcements',
			category: 'social'
		},
		{
			id: 'github-main',
			platform: 'github',
			url: 'https://github.com/webkit',
			icon: 'Github',
			username: 'webkit',
			followerCount: 8500,
			color: '#333',
			isActive: true,
			order: 2,
			target: '_blank',
			description: 'Star us on GitHub and contribute to the project',
			category: 'professional'
		},
		{
			id: 'linkedin-main',
			platform: 'linkedin',
			url: 'https://linkedin.com/company/webkit',
			icon: 'Linkedin',
			username: 'webkit',
			color: '#0077B5',
			isActive: true,
			order: 3,
			target: '_blank',
			description: 'Connect with us on LinkedIn',
			category: 'professional'
		},
		{
			id: 'discord-main',
			platform: 'discord',
			url: 'https://discord.gg/webkit',
			icon: 'MessageCircle',
			username: 'webkit',
			color: '#5865F2',
			isActive: true,
			order: 4,
			target: '_blank',
			description: 'Join our Discord community for support and discussions',
			category: 'communication'
		}
	],

	sharing: {
		enabled: true,
		platforms: ['twitter', 'facebook', 'linkedin'],
		defaultMessage: 'Check out WebKit - the modern web development toolkit!',
		defaultHashtags: ['webkit', 'sveltekit', 'webdev'],
		defaultImage: 'https://webkit.dev/og-image.jpg'
	},

	feeds: {
		enabled: true,
		platforms: ['twitter', 'github'],
		maxItems: 5,
		cacheTime: 3600000 // 1 hour
	},

	analytics: {
		enabled: true,
		trackingId: 'GA-XXXXXXX-X',
		customEvents: ['social_share', 'social_follow', 'social_click']
	}
};

/**
 * Helper functions for social media
 */
export class SocialHelper {
	/**
	 * Get social links by category
	 */
	static getByCategory(links: SocialLink[], category: string): SocialLink[] {
		return links.filter(link => link.category === category && link.isActive);
	}

	/**
	 * Get social link by platform
	 */
	static getByPlatform(links: SocialLink[], platform: string): SocialLink | null {
		return links.find(link => link.platform === platform && link.isActive) || null;
	}

	/**
	 * Generate share URL for a platform
	 */
	static generateShareUrl(platform: string, options: {
		url: string;
		text?: string;
		hashtag?: string;
		via?: string;
	}): string {
		const platformConfig = socialPlatforms[platform as keyof typeof socialPlatforms];
		if (!platformConfig || !platformConfig.shareUrl) {
			return '';
		}

		const params = new URLSearchParams();
		params.set('url', options.url);

		if (options.text) {
			params.set('text', options.text);
		}

		if (options.hashtag) {
			if (platform === 'twitter') {
				params.set('hashtags', options.hashtag);
			}
		}

		if (options.via) {
			params.set('via', options.via);
		}

		return `${platformConfig.shareUrl}?${params.toString()}`;
	}

	/**
	 * Format follower count
	 */
	static formatFollowers(count: number): string {
		if (count >= 1000000) {
			return `${(count / 1000000).toFixed(1)}M`;
		}
		if (count >= 1000) {
			return `${(count / 1000).toFixed(1)}K`;
		}
		return count.toString();
	}

	/**
	 * Get platform color
	 */
	static getPlatformColor(platform: string): string {
		const config = socialPlatforms[platform as keyof typeof socialPlatforms];
		return config?.color || '#666';
	}

	/**
	 * Get platform icon
	 */
	static getPlatformIcon(platform: string): string {
		const config = socialPlatforms[platform as keyof typeof socialPlatforms];
		return config?.icon || 'Globe';
	}

	/**
	 * Sort links by order
	 */
	static sortByOrder(links: SocialLink[]): SocialLink[] {
		return [...links].sort((a, b) => (a.order || 0) - (b.order || 0));
	}
}

/**
 * Social media hooks and utilities
 */
export const useSocial = () => {
	return {
		config: socialConfig,
		platforms: socialPlatforms,
		helper: SocialHelper,
		getActiveLinks: () => socialConfig.links.filter(link => link.isActive),
		getProfiles: () => socialConfig.profiles,
		getSharingConfig: () => socialConfig.sharing,
		generateShareUrl: SocialHelper.generateShareUrl
	};
};

/**
 * Default export
 */
export default socialConfig;