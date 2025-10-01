<script lang="ts">
import Hero-section from '../lib/components/hero-section/Hero-section.svelte';
import Team-members from '../lib/components/team-members/Team-members.svelte';
</script>

<svelte:head>
	<title>Team</title>
	<meta name="description" content="Team page created with enhanced WebKit CLI" />
</svelte:head>

<div class="min-h-screen flex flex-col">
	<Hero-section />
	<Team-members />
</div>