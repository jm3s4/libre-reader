<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import type { LibreReader } from 'librereader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');
</script>

<div class="container flex items-center justify-between">
	<div class="flex items-center"></div>

	<Button
		variant="destructive"
		on:click="{() => reader.pluginManager.unregister('zen-mode')}"
	>
		Unregister Zen Mode
	</Button>
</div>
