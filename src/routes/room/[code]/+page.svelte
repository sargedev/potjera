<script lang="ts">
	import Room from '#lib/Room.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<Room code={data.code} role="player" />