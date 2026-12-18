<script lang="ts">
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<main class="flex min-h-screen items-center justify-center bg-slate-100 p-6">
	<div class="grid w-full max-w-4xl gap-6 md:grid-cols-2">
		<!-- Admin login -->
		<form
			method="POST"
			action="?/login"
			class="flex flex-col gap-5 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
		>
			<div>
				<h2 class="text-xl font-semibold text-slate-900">Admin login</h2>
				<p class="mt-1 text-sm text-slate-600">Log in to start a session and get a join code.</p>
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="password" class="text-sm font-medium text-slate-700">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="current-password"
					class="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200"
				/>
				{#if form?.loginError}
					<p class="text-sm text-red-600">{form.loginError}</p>
				{/if}
			</div>

			<button
				type="submit"
				class="mt-auto rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
			>
				Start session
			</button>
		</form>

		<!-- Join code -->
		<form
			method="POST"
			action="?/join"
			class="flex flex-col gap-5 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200"
		>
			<div>
				<h2 class="text-xl font-semibold text-slate-900">Join with a code</h2>
				<p class="mt-1 text-sm text-slate-600">Enter the code you were given to join.</p>
			</div>

			<div class="flex flex-col gap-1.5">
				<label for="code" class="text-sm font-medium text-slate-700">Join code</label>
				<input
					id="code"
					name="code"
					type="text"
					required
					autocomplete="off"
					autocapitalize="characters"
					spellcheck="false"
					class="rounded-lg border border-slate-300 px-3 py-2 font-mono tracking-widest text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
				/>
				{#if form?.joinError}
					<p class="text-sm text-red-600">{form.joinError}</p>
				{/if}
			</div>

			<button
				type="submit"
				class="mt-auto rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white shadow hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2"
			>
				Join
			</button>
		</form>
	</div>
</main>