export interface ColorConfig {
	"base-100": string;
	"base-200": string;
	"base-300": string;
	"base-content": string;
	primary: string;
	"primary-content": string;
	secondary: string;
	"secondary-content": string;
	accent: string;
	"accent-content": string;
	neutral: string;
	"neutral-content": string;
	info: string;
	"info-content": string;
	success: string;
	"success-content": string;
	warning: string;
	"warning-content": string;
	error: string;
	"error-content": string;
}

export interface ThemeConfig {
	name: string;
	default: boolean;
	prefersDark: boolean;
	colorScheme: "light" | "dark";
	colors: ColorConfig;
	radius: {
		selector: string;
		field: string;
		box: string;
	};
	size: {
		selector: string;
		field: string;
	};
	border: string;
	depth: number;
	noise: number;
}

export interface ClientThemeConfig {
	clientName: string;
	lightTheme: ThemeConfig;
	darkTheme?: ThemeConfig; // Optional dark theme support
	enableDarkMode: boolean;
	defaultTheme: "light" | "dark" | "auto";
}

export const defaultLightTheme: ThemeConfig = {
	name: "light",
	default: true,
	prefersDark: false,
	colorScheme: "light",
	colors: {
		"base-100": "oklch(100% 0 0)",
		"base-200": "oklch(98% 0 0)",
		"base-300": "oklch(95% 0 0)",
		"base-content": "oklch(21% 0.006 285.885)",
		primary: "oklch(45% 0.24 277.023)",
		"primary-content": "oklch(93% 0.034 272.788)",
		secondary: "oklch(65% 0.241 354.308)",
		"secondary-content": "oklch(94% 0.028 342.258)",
		accent: "oklch(77% 0.152 181.912)",
		"accent-content": "oklch(38% 0.063 188.416)",
		neutral: "oklch(14% 0.005 285.823)",
		"neutral-content": "oklch(92% 0.004 286.32)",
		info: "oklch(74% 0.16 232.661)",
		"info-content": "oklch(29% 0.066 243.157)",
		success: "oklch(76% 0.177 163.223)",
		"success-content": "oklch(37% 0.077 168.94)",
		warning: "oklch(82% 0.189 84.429)",
		"warning-content": "oklch(41% 0.112 45.904)",
		error: "oklch(71% 0.194 13.428)",
		"error-content": "oklch(27% 0.105 12.094)",
	},
	radius: {
		selector: "0.25rem",
		field: "0rem",
		box: "0.25rem",
	},
	size: {
		selector: "0.25rem",
		field: "0.25rem",
	},
	border: "0.5px",
	depth: 0,
	noise: 0,
};

export const defaultDarkTheme: ThemeConfig = {
	name: "dark",
	default: false,
	prefersDark: true,
	colorScheme: "dark",
	colors: {
		"base-100": "oklch(11% 0.006 285.823)",
		"base-200": "oklch(14% 0.005 285.823)",
		"base-300": "oklch(16% 0.006 285.823)",
		"base-content": "oklch(92% 0.004 286.32)",
		primary: "oklch(54% 0.245 277.023)",
		"primary-content": "oklch(93% 0.034 272.788)",
		secondary: "oklch(70% 0.241 354.308)",
		"secondary-content": "oklch(94% 0.028 342.258)",
		accent: "oklch(82% 0.152 181.912)",
		"accent-content": "oklch(38% 0.063 188.416)",
		neutral: "oklch(14% 0.005 285.823)",
		"neutral-content": "oklch(92% 0.004 286.32)",
		info: "oklch(74% 0.16 232.661)",
		"info-content": "oklch(29% 0.066 243.157)",
		success: "oklch(76% 0.177 163.223)",
		"success-content": "oklch(37% 0.077 168.94)",
		warning: "oklch(82% 0.189 84.429)",
		"warning-content": "oklch(41% 0.112 45.904)",
		error: "oklch(71% 0.194 13.428)",
		"error-content": "oklch(27% 0.105 12.094)",
	},
	radius: {
		selector: "0.25rem",
		field: "0rem",
		box: "0.25rem",
	},
	size: {
		selector: "0.25rem",
		field: "0.25rem",
	},
	border: "0.5px",
	depth: 0,
	noise: 0,
};

export const themePresets: Record<string, ClientThemeConfig> = {
	modern: {
		clientName: "Modern",
		lightTheme: {
			...defaultLightTheme,
			name: "modern-light",
			colors: {
				...defaultLightTheme.colors,
				primary: "oklch(45% 0.24 277.023)",
				accent: "oklch(77% 0.152 181.912)",
			},
		},
		darkTheme: {
			...defaultDarkTheme,
			name: "modern-dark",
			colors: {
				...defaultDarkTheme.colors,
				primary: "oklch(54% 0.245 277.023)",
				accent: "oklch(82% 0.152 181.912)",
			},
		},
		enableDarkMode: true,
		defaultTheme: "light",
	},
	minimal: {
		clientName: "Minimal",
		lightTheme: {
			...defaultLightTheme,
			name: "minimal-light",
			colors: {
				...defaultLightTheme.colors,
				primary: "oklch(30% 0.01 285.823)",
				accent: "oklch(45% 0.24 277.023)",
			},
			radius: {
				selector: "0.125rem",
				field: "0rem",
				box: "0.125rem",
			},
		},
		enableDarkMode: false,
		defaultTheme: "light",
	},
	corporate: {
		clientName: "Corporate",
		lightTheme: {
			...defaultLightTheme,
			name: "corporate-light",
			colors: {
				...defaultLightTheme.colors,
				primary: "oklch(35% 0.15 220)",
				accent: "oklch(15% 0.01 220)",
			},
			radius: {
				selector: "0rem",
				field: "0rem",
				box: "0rem",
			},
		},
		darkTheme: {
			...defaultDarkTheme,
			name: "corporate-dark",
			colors: {
				...defaultDarkTheme.colors,
				primary: "oklch(45% 0.18 220)",
				accent: "oklch(25% 0.01 220)",
			},
			radius: {
				selector: "0rem",
				field: "0rem",
				box: "0rem",
			},
		},
		enableDarkMode: true,
		defaultTheme: "light",
	},
};

export function generateThemeCSS(theme: ThemeConfig): string {
	return `
@plugin "daisyui/theme" {
	name: "${theme.name}";
	default: ${theme.default};
	prefersdark: ${theme.prefersDark};
	color-scheme: "${theme.colorScheme}";
	--color-base-100: ${theme.colors["base-100"]};
	--color-base-200: ${theme.colors["base-200"]};
	--color-base-300: ${theme.colors["base-300"]};
	--color-base-content: ${theme.colors["base-content"]};
	--color-primary: ${theme.colors.primary};
	--color-primary-content: ${theme.colors["primary-content"]};
	--color-secondary: ${theme.colors.secondary};
	--color-secondary-content: ${theme.colors["secondary-content"]};
	--color-accent: ${theme.colors.accent};
	--color-accent-content: ${theme.colors["accent-content"]};
	--color-neutral: ${theme.colors.neutral};
	--color-neutral-content: ${theme.colors["neutral-content"]};
	--color-info: ${theme.colors.info};
	--color-info-content: ${theme.colors["info-content"]};
	--color-success: ${theme.colors.success};
	--color-success-content: ${theme.colors["success-content"]};
	--color-warning: ${theme.colors.warning};
	--color-warning-content: ${theme.colors["warning-content"]};
	--color-error: ${theme.colors.error};
	--color-error-content: ${theme.colors["error-content"]};
	--radius-selector: ${theme.radius.selector};
	--radius-field: ${theme.radius.field};
	--radius-box: ${theme.radius.box};
	--size-selector: ${theme.size.selector};
	--size-field: ${theme.size.field};
	--border: ${theme.border};
	--depth: ${theme.depth};
	--noise: ${theme.noise};
}`;
}

export function generateClientThemeCSS(config: ClientThemeConfig): string {
	let css = generateThemeCSS(config.lightTheme);

	if (config.enableDarkMode && config.darkTheme) {
		css += generateThemeCSS(config.darkTheme);
	}

	return css;
}
