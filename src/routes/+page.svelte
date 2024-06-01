<script lang="ts">
	import Player from '$lib/components/player/player.svelte';
	import { MOCKED_PLAINTEXT_TINY } from '$lib/mocks/plaintext';
	import { PlaintextParser } from '$lib/parsers/plaintext';

	const nodes = new PlaintextParser(MOCKED_PLAINTEXT_TINY).getTextNodes();
</script>

<Player
	{nodes}
	wordsPerMinute="{300}"
	wordsAtATime="{1}"
	highlightMode="single"
/>
