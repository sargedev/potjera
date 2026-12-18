<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	$effect(() => {
		const code = data.code;
		const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
		const socket = new WebSocket(`${protocol}://${location.host}/ws?code=${code}&role=display`);

		// If the connection drops or the session ends, reload after a moment. The
		// page load re-checks the room: it reconnects if the session still exists
		// and goes back to the code form if it doesn't.
		socket.onclose = () => setTimeout(() => location.reload(), 2000);

		return () => {
			socket.onclose = null; // closing on purpose shouldn't trigger a reload
			socket.close();
		};
	});
</script>

<!-- Connected to this room. Intentionally blank for now; content goes here later. -->
<div class="fixed inset-0 bg-black"></div>