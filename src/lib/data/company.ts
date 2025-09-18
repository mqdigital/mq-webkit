/**
 * Company information and organizational data
 */

export interface CompanyInfo {
	id: string;
	name: string;
	legalName?: string;
	tagline: string;
	description: string;
	mission?: string;
	vision?: string;
	values?: string[];
	foundedYear: number;
	employeeCount?: string;
	industry: string;
	headquarters: {
		city: string;
		state: string;
		country: string;
		address?: string;
	};
	website?: string;
	email?: string;
	phone?: string;
	logo?: string;
	favicon?: string;
	socialLinks?: {
		platform: string;
		url: string;
		username?: string;
	}[];
	badges?: {
		name: string;
		description: string;
		icon?: string;
		color?: string;
	}[];
	statistics?: {
		[key: string]: number | string;
	};
	isVerified: boolean;
	isPublic: boolean;
}

export interface TeamMember {
	id: string;
	name: string;
	role: string;
	department: string;
	bio?: string;
	avatar?: string;
	email?: string;
	phone?: string;
	socialLinks?: {
		platform: string;
		url: string;
	}[];
	skills?: string[];
	joinDate: string;
	isActive: boolean;
	order?: number;
	isFeatured: boolean;
	availability?: 'full-time' | 'part-time' | 'contract' | 'freelance';
	location?: string;
	languages?: string[];
	certifications?: {
		name: string;
		issuer: string;
		date: string;
		url?: string;
	}[];
}

export interface Department {
	id: string;
	name: string;
	description?: string;
	head?: TeamMember;
	members: TeamMember[];
	color?: string;
	order?: number;
}

export interface CompanyConfig {
	info: CompanyInfo;
	team: TeamMember[];
	departments: Department[];
	culture: {
		values: string[];
		benefits: string[];
		perks: string[];
		workEnvironment: string;
	};
	hiring: {
		isHiring: boolean;
		openPositions: {
			id: string;
			title: string;
			department: string;
			location: string;
			type: 'full-time' | 'part-time' | 'contract' | 'internship';
			experience: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
			description: string;
			requirements: string[];
			niceToHave: string[];
			salary?: {
				min: number;
				max: number;
				currency: string;
				period: 'hour' | 'year';
			};
			applicationUrl?: string;
			postedDate: string;
			deadline?: string;
		}[];
	};
	achievements: {
		awards: {
			name: string;
			organization: string;
			date: string;
			description?: string;
		}[];
		certifications: {
			name: string;
			issuer: string;
			date: string;
			expires?: string;
			url?: string;
		}[];
		milestones: {
			date: string;
			title: string;
			description: string;
		}[];
	};
}

/**
 * Company information configuration
 */
export const companyConfig: CompanyConfig = {
	info: {
		id: 'webkit-company',
		name: 'WebKit',
		legalName: 'WebKit Technologies Inc.',
		tagline: 'Building the Future of Web Development',
		description: 'WebKit is a modern web development toolkit that provides developers with the tools, components, and infrastructure needed to build exceptional web applications quickly and efficiently.',
		mission: 'To empower developers worldwide with cutting-edge tools and technologies that simplify web development while maintaining the highest standards of quality, performance, and user experience.',
		vision: 'To become the leading platform for modern web development, enabling millions of developers to create beautiful, fast, and accessible web applications.',
		values: [
			'Innovation',
			'Quality',
			'Community',
			'Accessibility',
			'Performance',
			'Open Source'
		],
		foundedYear: 2022,
		employeeCount: '11-50',
		industry: 'Software Development',
		headquarters: {
			city: 'San Francisco',
			state: 'CA',
			country: 'United States',
			address: '123 WebKit Street, San Francisco, CA 94105'
		},
		website: 'https://webkit.dev',
		email: 'hello@webkit.dev',
		phone: '+1 (555) 123-4567',
		logo: '/logo.png',
		favicon: '/favicon.ico',
		socialLinks: [
			{
				platform: 'Twitter',
				url: 'https://twitter.com/webkitdev',
				username: 'webkitdev'
			},
			{
				platform: 'GitHub',
				url: 'https://github.com/webkit',
				username: 'webkit'
			},
			{
				platform: 'LinkedIn',
				url: 'https://linkedin.com/company/webkit',
				username: 'webkit'
			}
		],
		badges: [
			{
				name: 'Open Source',
				description: '100% Open Source Project',
				icon: 'Code',
				color: '#10B981'
			},
			{
				name: 'TypeScript',
				description: 'Built with TypeScript',
				icon: 'Type',
				color: '#3178C6'
			},
			{
				name: 'SvelteKit',
				description: 'Powered by SvelteKit',
				icon: 'Zap',
				color: '#FF3E00'
			},
			{
				name: 'MIT License',
				description: 'MIT Licensed',
				icon: 'FileText',
				color: '#6B7280'
			}
		],
		statistics: {
			'Downloads': '50K+',
			'GitHub Stars': '8.5K+',
			'Contributors': '150+',
			'Community Members': '25K+',
			'Countries': '120+'
		},
		isVerified: true,
		isPublic: true
	},

	team: [
		{
			id: 'team-ceo',
			name: 'Alex Johnson',
			role: 'Chief Executive Officer',
			department: 'Leadership',
			bio: 'Passionate about open source and modern web development with over 15 years of experience in the tech industry.',
			avatar: '/team/alex-johnson.jpg',
			email: 'alex@webkit.dev',
			phone: '+1 (555) 123-4567',
			socialLinks: [
				{
					platform: 'Twitter',
					url: 'https://twitter.com/alexjohnson'
				},
				{
					platform: 'LinkedIn',
					url: 'https://linkedin.com/in/alexjohnson'
				}
			],
			skills: ['Leadership', 'Strategy', 'Product Management', 'Open Source'],
			joinDate: '2022-01-15',
			isActive: true,
			order: 1,
			isFeatured: true,
			availability: 'full-time',
			location: 'San Francisco, CA',
			languages: ['English', 'Spanish'],
			certifications: [
				{
					name: 'Executive Leadership',
					issuer: 'Harvard Business School',
					date: '2020-06-15'
				}
			]
		},
		{
			id: 'team-cto',
			name: 'Sarah Chen',
			role: 'Chief Technology Officer',
			department: 'Engineering',
			bio: 'Full-stack developer and open source contributor with expertise in TypeScript, Svelte, and modern web technologies.',
			avatar: '/team/sarah-chen.jpg',
			email: 'sarah@webkit.dev',
			socialLinks: [
				{
					platform: 'GitHub',
					url: 'https://github.com/sarahchen'
				},
				{
					platform: 'Twitter',
					url: 'https://twitter.com/sarahchen'
				}
			],
			skills: ['TypeScript', 'Svelte', 'Node.js', 'Architecture', 'Open Source'],
			joinDate: '2022-02-01',
			isActive: true,
			order: 2,
			isFeatured: true,
			availability: 'full-time',
			location: 'Seattle, WA',
			languages: ['English', 'Mandarin'],
			certifications: [
				{
					name: 'AWS Certified Solutions Architect',
					issuer: 'Amazon Web Services',
					date: '2021-09-20'
				}
			]
		},
		{
			id: 'team-lead-dev',
			name: 'Michael Rodriguez',
			role: 'Lead Developer',
			department: 'Engineering',
			bio: 'Senior full-stack developer with a passion for creating elegant solutions to complex problems.',
			avatar: '/team/michael-rodriguez.jpg',
			email: 'michael@webkit.dev',
			socialLinks: [
				{
					platform: 'GitHub',
					url: 'https://github.com/michaelrodriguez'
				}
			],
			skills: ['JavaScript', 'TypeScript', 'SvelteKit', 'Testing', 'CI/CD'],
			joinDate: '2022-03-15',
			isActive: true,
			order: 3,
			isFeatured: true,
			availability: 'full-time',
			location: 'Austin, TX',
			languages: ['English', 'Spanish']
		},
		{
			id: 'team-design-lead',
			name: 'Emily Davis',
			role: 'Design Lead',
			department: 'Design',
			bio: 'UX/UI designer focused on creating beautiful, accessible, and user-friendly interfaces.',
			avatar: '/team/emily-davis.jpg',
			email: 'emily@webkit.dev',
			socialLinks: [
				{
					platform: 'Dribbble',
					url: 'https://dribbble.com/emilydavis'
				},
				{
					platform: 'Behance',
					url: 'https://behance.net/emilydavis'
				}
			],
			skills: ['UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'Accessibility'],
			joinDate: '2022-04-01',
			isActive: true,
			order: 4,
			isFeatured: true,
			availability: 'full-time',
			location: 'New York, NY',
			languages: ['English', 'French']
		},
		{
			id: 'team-community-manager',
			name: 'David Kim',
			role: 'Community Manager',
			department: 'Community',
			bio: 'Community builder and developer advocate passionate about connecting developers and fostering collaboration.',
			avatar: '/team/david-kim.jpg',
			email: 'david@webkit.dev',
			socialLinks: [
				{
					platform: 'Twitter',
					url: 'https://twitter.com/davidkim'
				},
				{
					platform: 'LinkedIn',
					url: 'https://linkedin.com/in/davidkim'
				}
			],
			skills: ['Community Management', 'Developer Relations', 'Content Creation', 'Social Media', 'Events'],
			joinDate: '2022-05-01',
			isActive: true,
			order: 5,
			isFeatured: false,
			availability: 'full-time',
			location: 'Los Angeles, CA',
			languages: ['English', 'Korean']
		}
	],

	departments: [
		{
			id: 'dept-leadership',
			name: 'Leadership',
			description: 'Executive team responsible for strategic direction and company vision',
			head: {
				id: 'team-ceo',
				name: 'Alex Johnson',
				role: 'Chief Executive Officer',
				department: 'Leadership',
				bio: 'Passionate about open source and modern web development with over 15 years of experience in the tech industry.',
				email: 'alex@webkit.dev',
				skills: ['Leadership', 'Strategy', 'Product Management', 'Open Source'],
				joinDate: '2022-01-15',
				isActive: true,
				order: 1,
				isFeatured: true,
				availability: 'full-time',
				location: 'San Francisco, CA',
				languages: ['English', 'Spanish']
			},
			members: [
				{
					id: 'team-ceo',
					name: 'Alex Johnson',
					role: 'Chief Executive Officer',
					department: 'Leadership',
					bio: 'Passionate about open source and modern web development with over 15 years of experience in the tech industry.',
					email: 'alex@webkit.dev',
					skills: ['Leadership', 'Strategy', 'Product Management', 'Open Source'],
					joinDate: '2022-01-15',
					isActive: true,
					order: 1,
					isFeatured: true,
					availability: 'full-time',
					location: 'San Francisco, CA',
					languages: ['English', 'Spanish']
				}
			],
			color: '#3B82F6',
			order: 1
		},
		{
			id: 'dept-engineering',
			name: 'Engineering',
			description: 'Development team building the WebKit platform and tools',
			head: {
				id: 'team-cto',
				name: 'Sarah Chen',
				role: 'Chief Technology Officer',
				department: 'Engineering',
				bio: 'Full-stack developer and open source contributor with expertise in TypeScript, Svelte, and modern web technologies.',
				email: 'sarah@webkit.dev',
				skills: ['TypeScript', 'Svelte', 'Node.js', 'Architecture', 'Open Source'],
				joinDate: '2022-02-01',
				isActive: true,
				order: 2,
				isFeatured: true,
				availability: 'full-time',
				location: 'Seattle, WA',
				languages: ['English', 'Mandarin']
			},
			members: [
				{
					id: 'team-cto',
					name: 'Sarah Chen',
					role: 'Chief Technology Officer',
					department: 'Engineering',
					bio: 'Full-stack developer and open source contributor with expertise in TypeScript, Svelte, and modern web technologies.',
					email: 'sarah@webkit.dev',
					skills: ['TypeScript', 'Svelte', 'Node.js', 'Architecture', 'Open Source'],
					joinDate: '2022-02-01',
					isActive: true,
					order: 2,
					isFeatured: true,
					availability: 'full-time',
					location: 'Seattle, WA',
					languages: ['English', 'Mandarin']
				},
				{
					id: 'team-lead-dev',
					name: 'Michael Rodriguez',
					role: 'Lead Developer',
					department: 'Engineering',
					bio: 'Senior full-stack developer with a passion for creating elegant solutions to complex problems.',
					email: 'michael@webkit.dev',
					skills: ['JavaScript', 'TypeScript', 'SvelteKit', 'Testing', 'CI/CD'],
					joinDate: '2022-03-15',
					isActive: true,
					order: 3,
					isFeatured: true,
					availability: 'full-time',
					location: 'Austin, TX',
					languages: ['English', 'Spanish']
				}
			],
			color: '#10B981',
			order: 2
		},
		{
			id: 'dept-design',
			name: 'Design',
			description: 'Design team creating beautiful and accessible user interfaces',
			head: {
				id: 'team-design-lead',
				name: 'Emily Davis',
				role: 'Design Lead',
				department: 'Design',
				bio: 'UX/UI designer focused on creating beautiful, accessible, and user-friendly interfaces.',
				email: 'emily@webkit.dev',
				skills: ['UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'Accessibility'],
				joinDate: '2022-04-01',
				isActive: true,
				order: 4,
				isFeatured: true,
				availability: 'full-time',
				location: 'New York, NY',
				languages: ['English', 'French']
			},
			members: [
				{
					id: 'team-design-lead',
					name: 'Emily Davis',
					role: 'Design Lead',
					department: 'Design',
					bio: 'UX/UI designer focused on creating beautiful, accessible, and user-friendly interfaces.',
					email: 'emily@webkit.dev',
					skills: ['UI Design', 'UX Research', 'Prototyping', 'Design Systems', 'Accessibility'],
					joinDate: '2022-04-01',
					isActive: true,
					order: 4,
					isFeatured: true,
					availability: 'full-time',
					location: 'New York, NY',
					languages: ['English', 'French']
				}
			],
			color: '#8B5CF6',
			order: 3
		},
		{
			id: 'dept-community',
			name: 'Community',
			description: 'Community team focused on developer relations and community building',
			head: {
				id: 'team-community-manager',
				name: 'David Kim',
				role: 'Community Manager',
				department: 'Community',
				bio: 'Community builder and developer advocate passionate about connecting developers and fostering collaboration.',
				email: 'david@webkit.dev',
				skills: ['Community Management', 'Developer Relations', 'Content Creation', 'Social Media', 'Events'],
				joinDate: '2022-05-01',
				isActive: true,
				order: 5,
				isFeatured: false,
				availability: 'full-time',
				location: 'Los Angeles, CA',
				languages: ['English', 'Korean']
			},
			members: [
				{
					id: 'team-community-manager',
					name: 'David Kim',
					role: 'Community Manager',
					department: 'Community',
					bio: 'Community builder and developer advocate passionate about connecting developers and fostering collaboration.',
					email: 'david@webkit.dev',
					skills: ['Community Management', 'Developer Relations', 'Content Creation', 'Social Media', 'Events'],
					joinDate: '2022-05-01',
					isActive: true,
					order: 5,
					isFeatured: false,
					availability: 'full-time',
					location: 'Los Angeles, CA',
					languages: ['English', 'Korean']
				}
			],
			color: '#F59E0B',
			order: 4
		}
	],

	culture: {
		values: [
			'Innovation - We embrace new technologies and approaches',
			'Quality - We maintain the highest standards in everything we build',
			'Community - We believe in the power of open source collaboration',
			'Accessibility - We build inclusive products for everyone',
			'Performance - We optimize for speed and efficiency',
			'Learning - We continuously grow and improve together'
		],
		benefits: [
			'Competitive salary and equity',
			'Flexible work arrangements',
			'Health, dental, and vision insurance',
			'Professional development budget',
			'Unlimited PTO',
			'Remote-first culture',
			'Home office setup allowance',
			'Learning and conference opportunities'
		],
		perks: [
			'Free snacks and beverages',
			'Team building events',
			'Wellness programs',
			'Parental leave',
			'Commuter benefits',
			'Employee referral program',
			'Open source contribution time',
			'Technology stipend'
		],
		workEnvironment: 'Remote-first with optional co-working spaces. We foster a collaborative environment where creativity and innovation thrive. Our team is distributed across the globe, working together to build amazing tools for developers.'
	},

	hiring: {
		isHiring: true,
		openPositions: [
			{
				id: 'position-senior-frontend',
				title: 'Senior Frontend Developer',
				department: 'Engineering',
				location: 'Remote',
				type: 'full-time',
				experience: 'senior',
				description: 'We are looking for a talented Senior Frontend Developer to join our team and help build the next generation of web development tools.',
				requirements: [
					'5+ years of experience in frontend development',
					'Expert knowledge of JavaScript and TypeScript',
					'Experience with Svelte/SvelteKit',
					'Understanding of modern build tools and workflows',
					'Experience with testing frameworks',
					'Strong problem-solving skills'
				],
				niceToHave: [
					'Open source contributions',
					'Experience with Node.js backend development',
					'Knowledge of design systems',
					'Experience with CI/CD pipelines'
				],
				salary: {
					min: 120000,
					max: 160000,
					currency: 'USD',
					period: 'year'
				},
				applicationUrl: 'https://webkit.dev/careers/senior-frontend-developer',
				postedDate: '2024-01-15',
				deadline: '2024-02-29'
			},
			{
				id: 'position-ux-designer',
				title: 'UX Designer',
				department: 'Design',
				location: 'Remote',
				type: 'full-time',
				experience: 'mid',
				description: 'Join our design team to create beautiful, accessible, and user-friendly interfaces for our developer tools.',
				requirements: [
					'3+ years of UX design experience',
					'Proficiency in design tools (Figma, Sketch, etc.)',
					'Understanding of accessibility standards',
					'Experience with design systems',
					'Strong portfolio showcasing your work',
					'Excellent communication skills'
				],
				niceToHave: [
					'Experience with developer tools',
					'Knowledge of HTML/CSS',
					'Understanding of component libraries',
					'Experience with user research'
				],
				salary: {
					min: 90000,
					max: 120000,
					currency: 'USD',
					period: 'year'
				},
				applicationUrl: 'https://webkit.dev/careers/ux-designer',
				postedDate: '2024-01-20',
				deadline: '2024-03-15'
			},
			{
				id: 'position-community-lead',
				title: 'Community Lead',
				department: 'Community',
				location: 'Remote',
				type: 'full-time',
				experience: 'mid',
				description: 'Help us build and grow our amazing developer community through events, content, and engagement.',
				requirements: [
					'3+ years of community management experience',
					'Experience with developer communities',
					'Excellent written and verbal communication skills',
					'Experience organizing events and meetups',
					'Knowledge of social media platforms',
					'Passion for open source'
				],
				niceToHave: [
					'Technical background',
					'Experience with content creation',
					'Public speaking experience',
					'Experience with developer relations'
				],
				salary: {
					min: 80000,
					max: 110000,
					currency: 'USD',
					period: 'year'
				},
				applicationUrl: 'https://webkit.dev/careers/community-lead',
				postedDate: '2024-01-25',
				deadline: '2024-03-01'
			}
		]
	},

	achievements: {
		awards: [
			{
				name: 'Best Open Source Project 2023',
				organization: 'Developer Choice Awards',
				date: '2023-12-15',
				description: 'Recognized for excellence in open source development and community impact'
			},
			{
				name: 'Innovation in Web Development',
				organization: 'Tech Innovation Summit',
				date: '2023-10-20',
				description: 'Awarded for groundbreaking work in modern web development tools'
			}
		],
		certifications: [
			{
				name: 'SOC 2 Type II',
				issuer: 'AICPA',
				date: '2023-06-01',
				expires: '2026-06-01'
			},
			{
				name: 'ISO 27001',
				issuer: 'International Organization for Standardization',
				date: '2023-05-15',
				expires: '2026-05-15'
			}
		],
		milestones: [
			{
				date: '2024-01-01',
				title: '50K+ Downloads',
				description: 'Reached 50,000+ downloads across all platforms'
			},
			{
				date: '2023-12-01',
				title: 'Version 2.0 Release',
				description: 'Major release with enhanced features and improved performance'
			},
			{
				date: '2023-10-15',
				title: '100+ Contributors',
				description: 'Growing community with over 100 active contributors'
			},
			{
				date: '2023-08-01',
				title: 'Enterprise Launch',
				description: 'Launched enterprise tier with advanced features and support'
			},
			{
				date: '2022-06-01',
				title: 'Public Launch',
				description: 'Official public launch of WebKit'
			}
		]
	}
};

/**
 * Helper functions for company information
 */
export class CompanyHelper {
	/**
	 * Get company info by ID
	 */
	static getCompanyInfo(): CompanyInfo {
		return companyConfig.info;
	}

	/**
	 * Get team members by department
	 */
	static getTeamMembersByDepartment(departmentId: string): TeamMember[] {
		const department = companyConfig.departments.find(dept => dept.id === departmentId);
		return department?.members || [];
	}

	/**
	 * Get featured team members
	 */
	static getFeaturedTeamMembers(): TeamMember[] {
		return companyConfig.team.filter(member => member.isFeatured);
	}

	/**
	 * Get team members by availability
	 */
	static getTeamMembersByAvailability(availability: string): TeamMember[] {
		return companyConfig.team.filter(member => member.availability === availability);
	}

	/**
	 * Get open positions by department
	 */
	static getOpenPositionsByDepartment(department: string): CompanyConfig['hiring']['openPositions'] {
		return companyConfig.hiring.openPositions.filter(position => position.department === department);
	}

	/**
	 * Get open positions by experience level
	 */
	static getOpenPositionsByExperience(experience: string): CompanyConfig['hiring']['openPositions'] {
		return companyConfig.hiring.openPositions.filter(position => position.experience === experience);
	}

	/**
	 * Get active team members
	 */
	static getActiveTeamMembers(): TeamMember[] {
		return companyConfig.team.filter(member => member.isActive);
	}

	/**
	 * Get department by ID
	 */
	static getDepartmentById(departmentId: string): Department | null {
		return companyConfig.departments.find(dept => dept.id === departmentId) || null;
	}

	/**
	 * Get department head
	 */
	static getDepartmentHead(departmentId: string): TeamMember | null {
		const department = companyConfig.departments.find(dept => dept.id === departmentId);
		return department?.head || null;
	}

	/**
	 * Sort team members by order
	 */
	static sortTeamMembersByOrder(members: TeamMember[]): TeamMember[] {
		return [...members].sort((a, b) => (a.order || 0) - (b.order || 0));
	}

	/**
	 * Sort departments by order
	 */
	static sortDepartmentsByOrder(departments: Department[]): Department[] {
		return [...departments].sort((a, b) => (a.order || 0) - (b.order || 0));
	}

	/**
	 * Format employee count
	 */
	static formatEmployeeCount(count: string): string {
		return count;
	}

	/**
	 * Calculate company age
	 */
	static getCompanyAge(): number {
		const currentYear = new Date().getFullYear();
		return currentYear - companyConfig.info.foundedYear;
	}

	/**
	 * Check if currently hiring
	 */
	static isHiring(): boolean {
		return companyConfig.hiring.isHiring && companyConfig.hiring.openPositions.length > 0;
	}

	/**
	 * Get recent achievements
	 */
	static getRecentAchievements(limit: number = 5): CompanyConfig['achievements']['milestones'] {
		return companyConfig.achievements.milestones.slice(0, limit);
	}
}

/**
 * Company hooks and utilities
 */
export const useCompany = () => {
	return {
		config: companyConfig,
		helper: CompanyHelper,
		getCompanyInfo: () => CompanyHelper.getCompanyInfo(),
		getTeamMembers: () => CompanyHelper.sortTeamMembersByOrder(companyConfig.team),
		getDepartments: () => CompanyHelper.sortDepartmentsByOrder(companyConfig.departments),
		getFeaturedTeamMembers: () => CompanyHelper.getFeaturedTeamMembers(),
		getActiveTeamMembers: () => CompanyHelper.getActiveTeamMembers(),
		getOpenPositions: () => companyConfig.hiring.openPositions,
		getCompanyAge: () => CompanyHelper.getCompanyAge(),
		isHiring: () => CompanyHelper.isHiring(),
		getRecentAchievements: () => CompanyHelper.getRecentAchievements()
	};
};

/**
 * Default export
 */
export default companyConfig;