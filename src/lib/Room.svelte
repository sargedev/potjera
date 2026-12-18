<script lang="ts">
	import { onMount } from 'svelte';

	let { code, role }: { code: string; role: 'admin' | 'player' } = $props();

	let playerCount = $state(0);
	let maxPlayers = $state(0);
	let displayCount = $state(0);
	let status = $state<'connecting' | 'open' | 'closed'>('connecting');
	let ended = $state(false);
	let full = $state(false);
	let socket: WebSocket | undefined;

	onMount(() => {
		const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
		socket = new WebSocket(`${protocol}://${location.host}/ws?code=${code}&role=${role}`);

		socket.onopen = () => (status = 'open');
		socket.onclose = (event) => {
			status = 'closed';
			if (event.code === 4001) full = true;
		};
		socket.onmessage = (event) => {
			const msg = JSON.parse(event.data);
			if (msg.type === 'presence') {
				playerCount = msg.players;
				maxPlayers = msg.max;
				displayCount = msg.displays;
			} else if (msg.type === 'closed') {
				ended = true;
			}
		};

		return () => socket?.close();
	});

	function endSession() {
		socket?.send(JSON.stringify({ type: 'close' }));
	}
</script>

<main class="mx-auto flex min-h-screen max-w-2xl flex-col gap-4 p-6">
	<header class="flex items-start justify-between gap-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
		<div>
			<p class="text-sm text-slate-600">
				{role === 'admin' ? 'Share this join code' : 'Session'}
			</p>
			<p class="font-mono text-4xl font-bold tracking-widest text-slate-900">{code}</p>
			<p class="mt-2 text-sm text-slate-600">
				{playerCount}{maxPlayers ? `/${maxPlayers}` : ''} players connected
				{#if role === 'admin'}
					· {displayCount} {displayCount === 1 ? 'display' : 'displays'} connected
				{/if}
			</p>
		</div>

		{#if role === 'admin'}
			<button
				onclick={endSession}
				class="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white shadow hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
			>
				End session
			</button>
		{/if}
	</header>

	<section class="flex-1 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
		{#if role === 'admin'}
			<p class="text-slate-900">Display controls will go here.</p>
			<p class="mt-4 text-sm text-slate-600">
				On the big-screen computer, open <span class="font-mono">/display</span> and enter the
				code above.
				<a href="/display/{code}" target="_blank" class="font-semibold text-blue-600 underline">
					Open a display on this computer
				</a>
			</p>
		{:else}
			<p class="text-slate-900">You're in. Waiting for the host…</p>
		{/if}
	</section>

	{#if status === 'closed'}
		<p class="rounded-lg bg-amber-100 px-4 py-2 text-amber-900">
			{#if full}
				This session is full.
			{:else if ended}
				The admin ended this session.
			{:else}
				Disconnected from the server.
			{/if}
			<a href="/" class="font-semibold underline">Back to home</a>
		</p>
	{/if}
</main>