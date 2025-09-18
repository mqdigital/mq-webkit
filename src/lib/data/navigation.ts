/**
 * Navigation data structure for the application
 */

export interface NavigationItem {
	id: string;
	label: string;
	href: string;
	icon?: string;
	description?: string;
	children?: NavigationItem[];
	badge?: string;
	active?: boolean;
	disabled?: boolean;
	external?: boolean;
	target?: '_blank' | '_self' | '_parent' | '_top';
	rel?: string;
	order?: number;
	permissions?: string[];
	hidden?: boolean;
}

export interface NavigationGroup {
	id: string;
	label: string;
	items: NavigationItem[];
	order?: number;
	hidden?: boolean;
}

export interface NavigationConfig {
	header: NavigationItem[];
	footer: NavigationItem[];
	sidebar?: NavigationGroup[];
	mobile?: NavigationItem[];
	breadcrumbs?: boolean;
	theme?: 'light' | 'dark' | 'auto';
	sticky?: boolean;
	responsive?: boolean;
	accessibility?: {
		skipLinks?: boolean;
		ariaLabels?: boolean;
		keyboardNav?: boolean;
	};
}

/**
 * Main navigation configuration
 */
export const navigationConfig: NavigationConfig = {
	header: [
		{
			id: 'home',
			label: 'Home',
			href: '/',
			icon: 'Home',
			description: 'Return to homepage',
			order: 1,
			active: true
		},
		{
			id: 'about',
			label: 'About',
			href: '/about',
			icon: 'Info',
			description: 'Learn more about us',
			order: 2
		},
		{
			id: 'services',
			label: 'Services',
			href: '/services',
			icon: 'Briefcase',
			description: 'Our services and offerings',
			order: 3,
			children: [
				{
					id: 'web-development',
					label: 'Web Development',
					href: '/services/web-development',
					description: 'Custom web development solutions',
					order: 1
				},
				{
					id: 'mobile-development',
					label: 'Mobile Development',
					href: '/services/mobile-development',
					description: 'Native and cross-platform mobile apps',
					order: 2
				},
				{
					id: 'consulting',
					label: 'Consulting',
					href: '/services/consulting',
					description: 'Technical consulting and strategy',
					order: 3
				}
			]
		},
		{
			id: 'portfolio',
			label: 'Portfolio',
			href: '/portfolio',
			icon: 'Folder',
			description: 'View our work',
			order: 4
		},
		{
			id: 'blog',
			label: 'Blog',
			href: '/blog',
			icon: 'FileText',
			description: 'Latest articles and insights',
			order: 5,
			badge: 'New'
		},
		{
			id: 'contact',
			label: 'Contact',
			href: '/contact',
			icon: 'Mail',
			description: 'Get in touch with us',
			order: 6
		}
	],

	footer: [
		{
			id: 'privacy',
			label: 'Privacy Policy',
			href: '/privacy',
			order: 1
		},
		{
			id: 'terms',
			label: 'Terms of Service',
			href: '/terms',
			order: 2
		},
		{
			id: 'cookies',
			label: 'Cookie Policy',
			href: '/cookies',
			order: 3
		},
		{
			id: 'sitemap',
			label: 'Sitemap',
			href: '/sitemap.xml',
			order: 4
		}
	],

	sidebar: [
		{
			id: 'getting-started',
			label: 'Getting Started',
			order: 1,
			items: [
				{
					id: 'installation',
					label: 'Installation',
					href: '/docs/getting-started/installation',
					order: 1
				},
				{
					id: 'quick-start',
					label: 'Quick Start',
					href: '/docs/getting-started/quick-start',
					order: 2
				},
				{
					id: 'project-structure',
					label: 'Project Structure',
					href: '/docs/getting-started/project-structure',
					order: 3
				}
			]
		},
		{
			id: 'components',
			label: 'Components',
			order: 2,
			items: [
				{
					id: 'ui-components',
					label: 'UI Components',
					href: '/docs/components/ui',
					order: 1
				},
				{
					id: 'layout-components',
					label: 'Layout Components',
					href: '/docs/components/layout',
					order: 2
				},
				{
					id: 'form-components',
					label: 'Form Components',
					href: '/docs/components/forms',
					order: 3
				}
			]
		}
	],

	mobile: [
		{
			id: 'mobile-home',
			label: 'Home',
			href: '/',
			icon: 'Home',
			order: 1
		},
		{
			id: 'mobile-menu',
			label: 'Menu',
			href: '/menu',
			icon: 'Menu',
			order: 2
		},
		{
			id: 'mobile-contact',
			label: 'Contact',
			href: '/contact',
			icon: 'Phone',
			order: 3
		}
	],

	breadcrumbs: true,
	theme: 'auto',
	sticky: true,
	responsive: true,
	accessibility: {
		skipLinks: true,
		ariaLabels: true,
		keyboardNav: true
	}
};

/**
 * Helper functions for navigation
 */
export class NavigationHelper {
	/**
	 * Find navigation item by ID
	 */
	static findById(items: NavigationItem[], id: string): NavigationItem | null {
		for (const item of items) {
			if (item.id === id) {
				return item;
			}
			if (item.children) {
				const found = this.findById(item.children, id);
				if (found) return found;
			}
		}
		return null;
	}

	/**
	 * Find navigation item by href
	 */
	static findByHref(items: NavigationItem[], href: string): NavigationItem | null {
		for (const item of items) {
			if (item.href === href) {
				return item;
			}
			if (item.children) {
				const found = this.findByHref(item.children, href);
				if (found) return found;
			}
		}
		return null;
	}

	/**
	 * Get active navigation item based on current path
	 */
	static getActiveItem(items: NavigationItem[], currentPath: string): NavigationItem | null {
		for (const item of items) {
			if (item.href === currentPath) {
				return item;
			}
			if (item.children) {
				const active = this.getActiveItem(item.children, currentPath);
				if (active) return active;
			}
		}
		return null;
	}

	/**
	 * Build breadcrumb trail
	 */
	static buildBreadcrumbs(items: NavigationItem[], currentPath: string): NavigationItem[] {
		const breadcrumbs: NavigationItem[] = [];

		const findPath = (items: NavigationItem[], path: string, currentTrail: NavigationItem[]): boolean => {
			for (const item of items) {
				const trail = [...currentTrail, item];
				if (item.href === path) {
					breadcrumbs.push(...trail);
					return true;
				}
				if (item.children && findPath(item.children, path, trail)) {
					return true;
				}
			}
			return false;
		};

		findPath(items, currentPath, []);
		return breadcrumbs;
	}

	/**
	 * Filter navigation items by permissions
	 */
	static filterByPermissions(items: NavigationItem[], userPermissions: string[]): NavigationItem[] {
		return items
			.filter(item => {
				if (item.permissions && item.permissions.length > 0) {
					return item.permissions.some(perm => userPermissions.includes(perm));
				}
				return true;
			})
			.map(item => ({
				...item,
				children: item.children ? this.filterByPermissions(item.children, userPermissions) : undefined
			}));
	}

	/**
	 * Sort navigation items by order
	 */
	static sortByOrder(items: NavigationItem[]): NavigationItem[] {
		return [...items].sort((a, b) => (a.order || 0) - (b.order || 0));
	}
}

/**
 * Navigation hooks and utilities
 */
export const useNavigation = () => {
	const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

	return {
		config: navigationConfig,
		currentPath,
		activeItem: NavigationHelper.getActiveItem(navigationConfig.header, currentPath),
		breadcrumbs: NavigationHelper.buildBreadcrumbs(navigationConfig.header, currentPath),
		findById: (id: string) => NavigationHelper.findById(navigationConfig.header, id),
		findByHref: (href: string) => NavigationHelper.findByHref(navigationConfig.header, href)
	};
};

/**
 * Default export
 */
export default navigationConfig;