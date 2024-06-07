<script lang="ts">
	import Reader from '$lib/components/reader.svelte';
	import { Parser } from '@lectora/parser-plain';

	const nodes = new Parser('Until now, trying to style an article.').getNodes();

	function handleFinish() {
		alert('Finished!');
	}
</script>

<Reader
	{nodes}
	onFinish="{handleFinish}"
/>
