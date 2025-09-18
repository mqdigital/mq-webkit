import { describe, it, expect } from 'vitest';
import { navigationConfig, NavigationHelper, useNavigation } from '../../../src/lib/data/navigation';

describe('Navigation Data', () => {
	describe('navigationConfig', () => {
		it('should have required structure', () => {
			expect(navigationConfig).toBeDefined();
			expect(navigationConfig.header).toBeInstanceOf(Array);
			expect(navigationConfig.footer).toBeInstanceOf(Array);
			expect(navigationConfig.sidebar).toBeInstanceOf(Array);
			expect(navigationConfig.mobile).toBeInstanceOf(Array);
		});

		it('should have valid header navigation items', () => {
			const homeItem = navigationConfig.header.find(item => item.id === 'home');
			expect(homeItem).toBeDefined();
			expect(homeItem?.label).toBe('Home');
			expect(homeItem?.href).toBe('/');
			expect(homeItem?.icon).toBe('Home');
		});

		it('should have nested navigation items', () => {
			const servicesItem = navigationConfig.header.find(item => item.id === 'services');
			expect(servicesItem?.children).toBeDefined();
			expect(servicesItem?.children?.length).toBeGreaterThan(0);
		});

		it('should have footer navigation items', () => {
			expect(navigationConfig.footer.length).toBeGreaterThan(0);
			expect(navigationConfig.footer[0]).toHaveProperty('id');
			expect(navigationConfig.footer[0]).toHaveProperty('label');
			expect(navigationConfig.footer[0]).toHaveProperty('href');
		});

		it('should have sidebar navigation groups', () => {
			expect(navigationConfig.sidebar?.length).toBeGreaterThan(0);
			const firstGroup = navigationConfig.sidebar?.[0];
			expect(firstGroup).toHaveProperty('id');
			expect(firstGroup).toHaveProperty('label');
			expect(firstGroup).toHaveProperty('items');
			expect(firstGroup?.items).toBeInstanceOf(Array);
		});
	});

	describe('NavigationHelper', () => {
		const testItems = [
			{
				id: 'home',
				label: 'Home',
				href: '/',
				icon: 'Home',
				order: 1
			},
			{
				id: 'services',
				label: 'Services',
				href: '/services',
				icon: 'Briefcase',
				order: 2,
				children: [
					{
						id: 'web-dev',
						label: 'Web Development',
						href: '/services/web-development',
						order: 1
					}
				]
			}
		];

		describe('findById', () => {
			it('should find item by ID in root level', () => {
				const result = NavigationHelper.findById(testItems, 'home');
				expect(result).toEqual(testItems[0]);
			});

			it('should find item by ID in nested children', () => {
				const result = NavigationHelper.findById(testItems, 'web-dev');
				expect(result).toEqual(testItems[1].children?.[0]);
			});

			it('should return null for non-existent ID', () => {
				const result = NavigationHelper.findById(testItems, 'non-existent');
				expect(result).toBeNull();
			});
		});

		describe('findByHref', () => {
			it('should find item by href in root level', () => {
				const result = NavigationHelper.findByHref(testItems, '/');
				expect(result).toEqual(testItems[0]);
			});

			it('should find item by href in nested children', () => {
				const result = NavigationHelper.findByHref(testItems, '/services/web-development');
				expect(result).toEqual(testItems[1].children?.[0]);
			});

			it('should return null for non-existent href', () => {
				const result = NavigationHelper.findByHref(testItems, '/non-existent');
				expect(result).toBeNull();
			});
		});

		describe('getActiveItem', () => {
			it('should find active item by current path', () => {
				const result = NavigationHelper.getActiveItem(testItems, '/services');
				expect(result).toEqual(testItems[1]);
			});

			it('should find active item in nested children', () => {
				const result = NavigationHelper.getActiveItem(testItems, '/services/web-development');
				expect(result).toEqual(testItems[1].children?.[0]);
			});

			it('should return null for non-matching path', () => {
				const result = NavigationHelper.getActiveItem(testItems, '/non-existent');
				expect(result).toBeNull();
			});
		});

		describe('buildBreadcrumbs', () => {
			it('should build breadcrumb trail for root item', () => {
				const result = NavigationHelper.buildBreadcrumbs(testItems, '/');
				expect(result).toHaveLength(1);
				expect(result[0]).toEqual(testItems[0]);
			});

			it('should build breadcrumb trail for nested item', () => {
				const result = NavigationHelper.buildBreadcrumbs(testItems, '/services/web-development');
				expect(result).toHaveLength(2);
				expect(result[0]).toEqual(testItems[1]);
				expect(result[1]).toEqual(testItems[1].children?.[0]);
			});

			it('should return empty array for non-existent path', () => {
				const result = NavigationHelper.buildBreadcrumbs(testItems, '/non-existent');
				expect(result).toHaveLength(0);
			});
		});

		describe('filterByPermissions', () => {
			const itemsWithPermissions = [
				{
					id: 'public',
					label: 'Public',
					href: '/public',
					order: 1
				},
				{
					id: 'admin',
					label: 'Admin',
					href: '/admin',
					permissions: ['admin'],
					order: 2
				},
				{
					id: 'user',
					label: 'User',
					href: '/user',
					permissions: ['user'],
					order: 3
				}
			];

			it('should return all items for admin user', () => {
				const result = NavigationHelper.filterByPermissions(itemsWithPermissions, ['admin']);
				expect(result).toHaveLength(3);
			});

			it('should filter items for regular user', () => {
				const result = NavigationHelper.filterByPermissions(itemsWithPermissions, ['user']);
				expect(result).toHaveLength(2);
				expect(result.find(item => item.id === 'admin')).toBeUndefined();
			});

			it('should return only public items for guest', () => {
				const result = NavigationHelper.filterByPermissions(itemsWithPermissions, []);
				expect(result).toHaveLength(1);
				expect(result[0].id).toBe('public');
			});
		});

		describe('sortByOrder', () => {
			const unorderedItems = [
				{ id: 'third', label: 'Third', href: '/third', order: 3 },
				{ id: 'first', label: 'First', href: '/first', order: 1 },
				{ id: 'second', label: 'Second', href: '/second', order: 2 }
			];

			it('should sort items by order', () => {
				const result = NavigationHelper.sortByOrder(unorderedItems);
				expect(result[0].id).toBe('first');
				expect(result[1].id).toBe('second');
				expect(result[2].id).toBe('third');
			});

			it('should handle items without order', () => {
				const itemsWithoutOrder = [
					{ id: 'second', label: 'Second', href: '/second', order: 2 },
					{ id: 'no-order', label: 'No Order', href: '/no-order' },
					{ id: 'first', label: 'First', href: '/first', order: 1 }
				];

				const result = NavigationHelper.sortByOrder(itemsWithoutOrder);
				expect(result[0].id).toBe('first');
				expect(result[1].id).toBe('second');
				expect(result[2].id).toBe('no-order');
			});
		});
	});

	describe('useNavigation', () => {
		// Mock window object
		const mockWindow = {
			location: {
				pathname: '/'
			}
		};

		beforeEach(() => {
			// Mock global window
			(global as any).window = mockWindow;
		});

		afterEach(() => {
			delete (global as any).window;
		});

		it('should provide navigation utilities', () => {
			const navigation = useNavigation();

			expect(navigation).toBeDefined();
			expect(navigation.config).toBeDefined();
			expect(navigation.currentPath).toBeDefined();
			expect(navigation.activeItem).toBeDefined();
			expect(navigation.breadcrumbs).toBeDefined();
			expect(navigation.findById).toBeInstanceOf(Function);
			expect(navigation.findByHref).toBeInstanceOf(Function);
		});

		it('should use current path from window', () => {
			mockWindow.location.pathname = '/services';

			const navigation = useNavigation();
			expect(navigation.currentPath).toBe('/services');
		});

		it('should find active item based on current path', () => {
			mockWindow.location.pathname = '/services';

			const navigation = useNavigation();
			expect(navigation.activeItem?.id).toBe('services');
		});

		it('should build breadcrumbs based on current path', () => {
			mockWindow.location.pathname = '/services/web-development';

			const navigation = useNavigation();
			expect(navigation.breadcrumbs).toHaveLength(2);
			expect(navigation.breadcrumbs[0].id).toBe('services');
		});
	});
});