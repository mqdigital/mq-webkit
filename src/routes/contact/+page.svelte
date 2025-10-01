<script lang="ts">
	import ContactForm from '$lib/components/forms/contact-form.svelte';
</script>

<svelte:head>
	<title>Contact - Fluffy Stuff</title>
	<meta name="description" content="Get in touch with Fluffy Stuff for custom cake orders" />
</svelte:head>

<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="max-w-2xl mx-auto">
			<div class="text-center mb-8">
				<h1 class="text-4xl font-bold mb-4">Contact Us</h1>
				<p class="text-lg text-base-content/70">
					Have a question or want to order a custom cake? We'd love to hear from you!
				</p>
			</div>

			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<ContactForm />
				</div>
			</div>

			<div class="grid md:grid-cols-3 gap-6 mt-8">
				<div class="text-center">
					<div class="text-3xl mb-2">📞</div>
					<h3 class="font-semibold mb-1">Phone</h3>
					<p class="text-base-content/70">(555) 123-CAKE</p>
				</div>
				<div class="text-center">
					<div class="text-3xl mb-2">📧</div>
					<h3 class="font-semibold mb-1">Email</h3>
					<p class="text-base-content/70">hello@fluffystuff.com</p>
				</div>
				<div class="text-center">
					<div class="text-3xl mb-2">📍</div>
					<h3 class="font-semibold mb-1">Location</h3>
					<p class="text-base-content/70">123 Sweet St, Cake City</p>
				</div>
			</div>
		</div>
	</div>
</div>