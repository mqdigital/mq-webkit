/**
 * Contact information and communication data
 */

export interface ContactInfo {
	id: string;
	type: 'email' | 'phone' | 'address' | 'website' | 'social' | 'other';
	label: string;
	value: string;
	icon?: string;
	description?: string;
	isPrimary: boolean;
	isPublic: boolean;
	order?: number;
	verification?: {
		isVerified: boolean;
		verifiedAt?: string;
		method: string;
	};
	metadata?: Record<string, any>;
}

export interface ContactForm {
	id: string;
	name: string;
	email: string;
	subject?: string;
	message: string;
	phone?: string;
	company?: string;
	website?: string;
	preferredContact?: 'email' | 'phone' | 'both';
	interest?: string;
	budget?: string;
	timeline?: string;
	attachments?: File[];
	privacyConsent: boolean;
	marketingConsent: boolean;
	createdAt: string;
	status: 'pending' | 'in-progress' | 'completed' | 'archived';
	assignedTo?: string;
	tags?: string[];
	priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface ContactMethod {
	id: string;
	name: string;
	description: string;
	icon: string;
	responseTime: string;
	availability?: {
		days: string[];
		hours: string;
		timezone: string;
	};
	isEnabled: boolean;
	order?: number;
}

export interface SupportHours {
	id: string;
	dayOfWeek: number;
	openTime: string;
	closeTime: string;
	isOpen: boolean;
	timezone: string;
	holidays?: string[];
}

export interface Location {
	id: string;
	name: string;
	type: 'headquarters' | 'office' | 'remote' | 'co-working';
	address: string;
	address2?: string;
	city: string;
	state: string;
	postalCode: string;
	country: string;
	latitude?: number;
	longitude?: number;
	phone?: string;
	email?: string;
	isPrimary: boolean;
	isOpen: boolean;
	hours?: SupportHours[];
	services?: string[];
	images?: string[];
	features?: string[];
}

export interface ContactConfig {
	contactInfo: ContactInfo[];
	contactMethods: ContactMethod[];
	locations: Location[];
	supportHours: SupportHours[];
	form: {
		enabled: boolean;
		fields: string[];
		validations: Record<string, any>;
		webhook?: string;
		emailNotifications: string[];
		captcha: boolean;
		rateLimit: {
			enabled: boolean;
			maxRequests: number;
			windowMs: number;
		};
	};
	crm: {
		enabled: boolean;
		provider?: string;
		apiKey?: string;
		webhookUrl?: string;
		fieldMappings?: Record<string, string>;
	};
	analytics: {
		enabled: boolean;
		trackingId?: string;
		events: string[];
	};
}

/**
 * Contact information configuration
 */
export const contactConfig: ContactConfig = {
	contactInfo: [
		{
			id: 'email-primary',
			type: 'email',
			label: 'Primary Email',
			value: 'hello@webkit.dev',
			icon: 'Mail',
			description: 'For general inquiries and support',
			isPrimary: true,
			isPublic: true,
			order: 1,
			verification: {
				isVerified: true,
				verifiedAt: '2023-01-15T00:00:00Z',
				method: 'email'
			}
		},
		{
			id: 'email-support',
			type: 'email',
			label: 'Support Email',
			value: 'support@webkit.dev',
			icon: 'HelpCircle',
			description: 'For technical support and bug reports',
			isPrimary: false,
			isPublic: true,
			order: 2,
			verification: {
				isVerified: true,
				verifiedAt: '2023-01-15T00:00:00Z',
				method: 'email'
			}
		},
		{
			id: 'phone-primary',
			type: 'phone',
			label: 'Phone',
			value: '+1 (555) 123-4567',
			icon: 'Phone',
			description: 'Monday - Friday, 9 AM - 6 PM PST',
			isPrimary: true,
			isPublic: true,
			order: 3
		},
		{
			id: 'address-office',
			type: 'address',
			label: 'Office Address',
			value: '123 WebKit Street, San Francisco, CA 94105',
			icon: 'MapPin',
			description: 'Our headquarters location',
			isPrimary: true,
			isPublic: true,
			order: 4
		},
		{
			id: 'website-primary',
			type: 'website',
			label: 'Website',
			value: 'https://webkit.dev',
			icon: 'Globe',
			description: 'Official website',
			isPrimary: true,
			isPublic: true,
			order: 5
		}
	],

	contactMethods: [
		{
			id: 'method-email',
			name: 'Email',
			description: 'Send us an email and we\'ll respond within 24 hours',
			icon: 'Mail',
			responseTime: '24 hours',
			availability: {
				days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
				hours: '9 AM - 6 PM',
				timezone: 'PST'
			},
			isEnabled: true,
			order: 1
		},
		{
			id: 'method-phone',
			name: 'Phone',
			description: 'Call us during business hours for immediate assistance',
			icon: 'Phone',
			responseTime: 'Immediate',
			availability: {
				days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
				hours: '9 AM - 6 PM',
				timezone: 'PST'
			},
			isEnabled: true,
			order: 2
		},
		{
			id: 'method-chat',
			name: 'Live Chat',
			description: 'Chat with our support team in real-time',
			icon: 'MessageCircle',
			responseTime: '5 minutes',
			availability: {
				days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
				hours: '9 AM - 6 PM',
				timezone: 'PST'
			},
			isEnabled: true,
			order: 3
		},
		{
			id: 'method-form',
			name: 'Contact Form',
			description: 'Fill out our contact form for detailed inquiries',
			icon: 'FileText',
			responseTime: '48 hours',
			isEnabled: true,
			order: 4
		}
	],

	locations: [
		{
			id: 'location-headquarters',
			name: 'WebKit Headquarters',
			type: 'headquarters',
			address: '123 WebKit Street',
			city: 'San Francisco',
			state: 'CA',
			postalCode: '94105',
			country: 'United States',
			latitude: 37.7749,
			longitude: -122.4194,
			phone: '+1 (555) 123-4567',
			email: 'hello@webkit.dev',
			isPrimary: true,
			isOpen: true,
			services: ['Web Development', 'Consulting', 'Support'],
			features: ['Parking', 'WiFi', 'Meeting Rooms', 'Coffee']
		}
	],

	supportHours: [
		{
			id: 'hours-monday',
			dayOfWeek: 1,
			openTime: '09:00',
			closeTime: '18:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-tuesday',
			dayOfWeek: 2,
			openTime: '09:00',
			closeTime: '18:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-wednesday',
			dayOfWeek: 3,
			openTime: '09:00',
			closeTime: '18:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-thursday',
			dayOfWeek: 4,
			openTime: '09:00',
			closeTime: '18:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-friday',
			dayOfWeek: 5,
			openTime: '09:00',
			closeTime: '18:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-saturday',
			dayOfWeek: 6,
			openTime: '10:00',
			closeTime: '16:00',
			isOpen: true,
			timezone: 'America/Los_Angeles'
		},
		{
			id: 'hours-sunday',
			dayOfWeek: 0,
			openTime: '00:00',
			closeTime: '00:00',
			isOpen: false,
			timezone: 'America/Los_Angeles'
		}
	],

	form: {
		enabled: true,
		fields: ['name', 'email', 'subject', 'message', 'phone', 'company'],
		validations: {
			name: { required: true, minLength: 2, maxLength: 100 },
			email: { required: true, type: 'email' },
			subject: { required: false, maxLength: 200 },
			message: { required: true, minLength: 10, maxLength: 5000 },
			phone: { required: false, type: 'tel' },
			company: { required: false, maxLength: 100 }
		},
		emailNotifications: ['hello@webkit.dev', 'support@webkit.dev'],
		captcha: true,
		rateLimit: {
			enabled: true,
			maxRequests: 5,
			windowMs: 3600000 // 1 hour
		}
	},

	crm: {
		enabled: false,
		provider: 'hubspot',
		fieldMappings: {
			name: 'firstname',
			email: 'email',
			phone: 'phone',
			company: 'company',
			message: 'message'
		}
	},

	analytics: {
		enabled: true,
		events: ['contact_form_submit', 'contact_form_success', 'contact_form_error']
	}
};

/**
 * Helper functions for contact information
 */
export class ContactHelper {
	/**
	 * Get primary contact info by type
	 */
	static getPrimaryByType(info: ContactInfo[], type: string): ContactInfo | null {
		return info.find(item => item.type === type && item.isPrimary) || null;
	}

	/**
	 * Get public contact info
	 */
	static getPublicInfo(info: ContactInfo[]): ContactInfo[] {
		return info.filter(item => item.isPublic);
	}

	/**
	 * Format phone number
	 */
	static formatPhone(phone: string): string {
		// Remove all non-digit characters
		const cleaned = phone.replace(/\D/g, '');

		// Check if the phone number has 10 digits (US format)
		if (cleaned.length === 10) {
			return cleaned.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
		}

		// Check if the phone number has 11 digits (US format with country code)
		if (cleaned.length === 11 && cleaned[0] === '1') {
			return `+1 ${cleaned.substring(1, 4)} ${cleaned.substring(4, 7)} ${cleaned.substring(7, 11)}`;
		}

		// Return original if format doesn't match
		return phone;
	}

	/**
	 * Check if location is currently open
	 */
	static isLocationOpen(location: Location): boolean {
		if (!location.isOpen) return false;

		const now = new Date();
		const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
		const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

		const todayHours = location.hours?.find(h => h.dayOfWeek === dayOfWeek);
		if (!todayHours || !todayHours.isOpen) return false;

		return currentTime >= todayHours.openTime && currentTime <= todayHours.closeTime;
	}

	/**
	 * Get next open time for location
	 */
	static getNextOpenTime(location: Location): string | null {
		const now = new Date();
		const dayOfWeek = now.getDay();
		const currentTime = now.toTimeString().slice(0, 5);

		// Check remaining hours today
		const todayHours = location.hours?.find(h => h.dayOfWeek === dayOfWeek);
		if (todayHours && todayHours.isOpen && currentTime < todayHours.openTime) {
			return `Today at ${todayHours.openTime}`;
		}

		// Check upcoming days
		for (let i = 1; i <= 7; i++) {
			const nextDay = (dayOfWeek + i) % 7;
			const nextHours = location.hours?.find(h => h.dayOfWeek === nextDay);
			if (nextHours && nextHours.isOpen) {
				const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
				return `${days[nextDay]} at ${nextHours.openTime}`;
			}
		}

		return null;
	}

	/**
	 * Validate contact form data
	 */
	static validateFormData(data: Partial<ContactForm>, validations: Record<string, any>): {
		isValid: boolean;
		errors: Record<string, string>;
	} {
		const errors: Record<string, string> = {};

		for (const [field, rules] of Object.entries(validations)) {
			const value = data[field as keyof ContactForm];

			if (rules.required && !value) {
				errors[field] = `${field} is required`;
				continue;
			}

			if (value) {
				if (rules.minLength && String(value).length < rules.minLength) {
					errors[field] = `${field} must be at least ${rules.minLength} characters`;
				}

				if (rules.maxLength && String(value).length > rules.maxLength) {
					errors[field] = `${field} must be less than ${rules.maxLength} characters`;
				}

				if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
					errors[field] = 'Please enter a valid email address';
				}

				if (rules.type === 'tel' && !/^\+?[\d\s\-\(\)]+$/.test(String(value))) {
					errors[field] = 'Please enter a valid phone number';
				}
			}
		}

		return {
			isValid: Object.keys(errors).length === 0,
			errors
		};
	}

	/**
	 * Sort contact info by order
	 */
	static sortByOrder(info: ContactInfo[]): ContactInfo[] {
		return [...info].sort((a, b) => (a.order || 0) - (b.order || 0));
	}
}

/**
 * Contact hooks and utilities
 */
export const useContact = () => {
	return {
		config: contactConfig,
		helper: ContactHelper,
		getPrimaryContact: (type: string) => ContactHelper.getPrimaryByType(contactConfig.contactInfo, type),
		getPublicContact: () => ContactHelper.getPublicInfo(contactConfig.contactInfo),
		getLocationStatus: (location: Location) => ({
			isOpen: ContactHelper.isLocationOpen(location),
			nextOpenTime: ContactHelper.getNextOpenTime(location)
		}),
		validateForm: (data: Partial<ContactForm>) => ContactHelper.validateFormData(data, contactConfig.form.validations)
	};
};

/**
 * Default export
 */
export default contactConfig;