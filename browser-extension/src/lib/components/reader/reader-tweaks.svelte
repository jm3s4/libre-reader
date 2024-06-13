<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import type { LibreReader } from 'librereader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');
</script>

<div class="container flex items-center justify-between">
	<div class="flex items-center"></div>

	<Button
		variant="default"
		on:click="{() =>
			reader.pluginManager.register(
				pluginZenMode({
					mountElement: document.body,
				}),
			)}"
	>
		Register Zen Mode
	</Button>

	<Button
		variant="destructive"
		on:click="{() => reader.pluginManager.unregister('zen-mode')}"
	>
		Unregister Zen Mode
	</Button>
</div>
