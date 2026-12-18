<script lang="ts">
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<main class="flex min-h-screen items-center justify-center bg-slate-100 p-6">
	<form
		method="POST"
		action="?/connect"
		class="flex w-full max-w-sm flex-col gap-5 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
	>
		<div>
			<h1 class="text-xl font-semibold text-slate-900">Display</h1>
			<p class="mt-1 text-sm text-slate-600">Enter the session code to show it on this screen.</p>
		</div>

		<div class="flex flex-col gap-1.5">
			<label for="code" class="text-sm font-medium text-slate-700">Session code</label>
			<input
				id="code"
				name="code"
				type="text"
				required
				autocomplete="off"
				autocapitalize="characters"
				spellcheck="false"
				class="rounded-lg border border-slate-300 px-3 py-2 font-mono tracking-widest text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
			/>
			{#if form?.error}
				<p class="text-sm text-red-600">{form.error}</p>
			{/if}
		</div>

		<button
			type="submit"
			class="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
		>
			Connect
		</button>
	</form>
</main>