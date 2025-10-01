<script lang="ts">
	import { onMount } from 'svelte';
	import BlogPostCard from '$lib/components/blog/blog-post-card.svelte';
	import BlogList from '$lib/components/blog/blog-list.svelte';

	let posts = [];
	let loading = true;

	onMount(async () => {
		// Fetch blog posts
		const response = await fetch('/api/blog/posts');
		posts = await response.json();
		loading = false;
	});
</script>

<svelte:head>
	<title>Blog - Fluffy Stuff</title>
	<meta name="description" content="Latest news and updates from Fluffy Stuff" />
</svelte:head>

<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold mb-4">Blog</h1>
			<p class="text-lg text-base-content/70">Latest news and updates from Fluffy Stuff</p>
		</div>

		{#if loading}
			<div class="text-center py-8">
				<span class="loading loading-spinner loading-lg"></span>
			</div>
		{:else}
			<BlogList {posts} />
		{/if}
	</div>
</div>