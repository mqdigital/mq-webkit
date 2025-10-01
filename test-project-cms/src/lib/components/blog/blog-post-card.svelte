<script lang="ts">
	export let title: string;
	export let excerpt: string;
	export let date: string;
	export let author: string;
	export let slug: string;
	export let category: string;
	export let coverImage: string | undefined = undefined;
</script>

<a href="/blog/{slug}" class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
	{#if coverImage}
		<figure>
			<img src={coverImage} alt={title} class="w-full h-48 object-cover" />
		</figure>
	{/if}
	<div class="card-body">
		<div class="flex items-center gap-2 text-sm text-base-content/70 mb-2">
			<span class="badge badge-primary">{category}</span>
			<span>{new Date(date).toLocaleDateString()}</span>
		</div>
		<h2 class="card-title">{title}</h2>
		<p class="text-base-content/70">{excerpt}</p>
		<div class="card-actions justify-end">
			<span class="text-primary">Read More →</span>
		</div>
	</div>
</a>