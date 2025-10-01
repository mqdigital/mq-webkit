<script lang="ts">
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';

	let formData = {
		name: '',
		email: '',
		phone: '',
		subject: '',
		message: ''
	};

	let submitting = false;
	let submitted = false;
	let errors: Record<string, string> = {};

	const validate = () => {
		errors = {};

		if (!formData.name.trim()) {
			errors.name = 'Name is required';
		}

		if (!formData.email.trim()) {
			errors.email = 'Email is required';
		} else if (!/^[^s@]+@[^s@]+.[^s@]+$/.test(formData.email)) {
			errors.email = 'Please enter a valid email';
		}

		if (!formData.message.trim()) {
			errors.message = 'Message is required';
		}

		return Object.keys(errors).length === 0;
	};

	const handleSubmit = enhance(async ({ result }) => {
		if (result.success) {
			submitted = true;
			formData = { name: '', email: '', phone: '', subject: '', message: '' };
		} else {
			errors = result.errors || {};
		}
		submitting = false;
	});
</script>

{#if submitted}
	<div class="alert alert-success" transition:fly={{ y: -20 }}>
		<span>Thank you for your message! We'll get back to you soon.</span>
	</div>
{:else}
	<form method="POST" action="/api/contact" on:submit|preventDefault={handleSubmit}>
		<div class="grid md:grid-cols-2 gap-4">
			<div class="form-control">
				<label class="label">
					<span class="label-text">Name *</span>
				</label>
				<input
					type="text"
					name="name"
					bind:value={formData.name}
					class="input input-bordered {errors.name ? 'input-error' : ''}"
					required
				/>
				{#if errors.name}
					<label class="label">
						<span class="label-text-alt text-error">{errors.name}</span>
					</label>
				{/if}
			</div>

			<div class="form-control">
				<label class="label">
					<span class="label-text">Email *</span>
				</label>
				<input
					type="email"
					name="email"
					bind:value={formData.email}
					class="input input-bordered {errors.email ? 'input-error' : ''}"
					required
				/>
				{#if errors.email}
					<label class="label">
						<span class="label-text-alt text-error">{errors.email}</span>
					</label>
				{/if}
			</div>

			<div class="form-control">
				<label class="label">
					<span class="label-text">Phone</span>
				</label>
				<input
					type="tel"
					name="phone"
					bind:value={formData.phone}
					class="input input-bordered"
				/>
			</div>

			<div class="form-control">
				<label class="label">
					<span class="label-text">Subject</span>
				</label>
				<input
					type="text"
					name="subject"
					bind:value={formData.subject}
					class="input input-bordered"
				/>
			</div>
		</div>

		<div class="form-control mt-4">
			<label class="label">
				<span class="label-text">Message *</span>
			</label>
			<textarea
				name="message"
				bind:value={formData.message}
				class="textarea textarea-bordered {errors.message ? 'textarea-error' : ''}"
				rows={4}
				required
			></textarea>
			{#if errors.message}
				<label class="label">
					<span class="label-text-alt text-error">{errors.message}</span>
				</label>
			{/if}
		</div>

		<div class="form-control mt-6">
			<button
				type="submit"
				class="btn btn-primary"
				disabled={submitting}
			>
				{#if submitting}
					<span class="loading loading-spinner loading-sm"></span>
				{:else}
					Send Message
				{/if}
			</button>
		</div>
	</form>
{/if}