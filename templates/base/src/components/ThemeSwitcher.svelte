<script lang="ts">
import { onMount } from "svelte";

export const clientTheme: string = "light";
export const enableDarkMode: boolean = true;
export const availableThemes: string[] = ["light", "dark"];

let currentTheme: string = clientTheme;

onMount(() => {
	// Initialize theme from localStorage or system preference
	const savedTheme = localStorage.getItem("theme");
	if (savedTheme) {
		currentTheme = savedTheme;
	} else if (
		enableDarkMode &&
		window.matchMedia("(prefers-color-scheme: dark)").matches
	) {
		currentTheme = "dark";
	}

	applyTheme(currentTheme);
});

function applyTheme(theme: string) {
	currentTheme = theme;
	document.documentElement.setAttribute("data-theme", theme);
	localStorage.setItem("theme", theme);

	// Update DaisyUI theme
	if (theme === "dark") {
		document.documentElement.classList.add("dark");
	} else {
		document.documentElement.classList.remove("dark");
	}
}

function setTheme(theme: string) {
	applyTheme(theme);
}

// Listen for system theme changes
if (enableDarkMode) {
	const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
	const handleSystemThemeChange = (e: MediaQueryListEvent) => {
		if (!localStorage.getItem("theme")) {
			applyTheme(e.matches ? "dark" : "light");
		}
	};

	darkModeQuery.addEventListener("change", handleSystemThemeChange);
}
</script>

<div class="theme-switcher">
	<div class="btn btn-ghost btn-circle" tabindex="0" role="button">
		<svg
			xmlns="http://www.w3.org/2000/svg"
			class="h-6 w-6"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
		>
			<path
				stroke-linecap="round"
				stroke-linejoin="round"
				stroke-width="2"
				d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
			/>
		</svg>
	</div>

	<div class="theme-switcher-content">
		{#each availableThemes as theme}
			<button
				class="btn btn-sm btn-block justify-start {currentTheme === theme ? 'btn-primary' : ''}"
				on:click={() => setTheme(theme)}
			>
				{#if theme === 'light'}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4 mr-2"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
						/>
					</svg>
					Light
				{:else if theme === 'dark'}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4 mr-2"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
						/>
					</svg>
					Dark
				{:else}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4 mr-2"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
						/>
					</svg>
					{theme}
				{/if}
			</button>
		{/each}
	</div>
</div>