<script lang="ts">
	import Player from '$lib/components/player/player.svelte';
	import { MOCKED_PLAINTEXT_MIDDLE } from '$lib/mocks/plaintext';
	import { PlaintextParser } from '$lib/parsers/plaintext';

	const nodes = new PlaintextParser(MOCKED_PLAINTEXT_MIDDLE).getTextNodes();
</script>

<Player {nodes} />
