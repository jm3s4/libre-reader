<script lang="ts">
	import { Highlighted } from '$lib/components/highlighted';
	import type { PlayerStore } from '$lib/stores/player.svelte';
	import { getContext } from 'svelte';

	const player = getContext<PlayerStore>('player');
</script>

<section
	class="flex-1 bg-primary/03 border-2 border-primary/20 p-12 flex flex-wrap items-center justify-center gap-6 rounded-lg"
>
	<Highlighted
		value="{player.currentValue}"
		mode="{player.options.highlightMode}"
	/>
</section>
