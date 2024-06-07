<script lang="ts">
	import { MOCKED_PLAINTEXT_TINY } from '$lib/mocks/plaintext';
	import { PlaintextParser } from '$lib/parsers/plaintext';
	import { Reader } from '@lector/svelte';
	import confetti from 'canvas-confetti';

	const nodes = new PlaintextParser(MOCKED_PLAINTEXT_TINY).getTextNodes();

	function handleFinish() {
		alert('Book finished!');

		confetti({
			particleCount: 100,
			scalar: 1.2,
			spread: 360,
			origin: { y: 0 },
		});
	}
</script>

<Reader
	{nodes}
	onFinish="{handleFinish}"
/>
