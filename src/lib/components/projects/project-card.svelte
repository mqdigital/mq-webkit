<script lang="ts">
	export let title: string;
	export let description: string;
	export let slug: string;
	export let category: string;
	export let imageUrl?: string;
	export let tags: string[] = [];
</script>

<a href="/projects/{slug}" class="card bg-base-100 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
	{#if imageUrl}
		<figure>
			<img src={imageUrl} alt={title} class="w-full h-48 object-cover" />
		</figure>
	{/if}
	<div class="card-body">
		<div class="flex items-center gap-2 mb-2">
			<span class="badge badge-primary">{category}</span>
			{#each tags as tag}
				<span class="badge badge-outline badge-sm">{tag}</span>
			{/each}
		</div>
		<h2 class="card-title">{title}</h2>
		<p class="text-base-content/70">{description}</p>
		<div class="card-actions justify-end">
			<span class="text-primary">View Project →</span>
		</div>
	</div>
</a>