<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import type { InterfaceActionPosition, LibreReader } from 'librereader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	function addActions() {
		reader.providers.interfaceActions?.clearActions();

		for (const [idx, position] of (['left', 'top', 'right', 'bottom'] as InterfaceActionPosition[]).entries()) {
			for (let i = 0; i < 10; i++) {
				reader.providers.interfaceActions?.addAction({
					id: `action-copy-to-clipboard-${idx}-${i}`,
					type: 'button',
					variant: 'ghost',
					icon: 'carbon:copy',
					tooltip: 'Copy to clipboard',
					position,
					onClick: (_, reader) => {
						navigator.clipboard.writeText(reader.currentValue);
					},
				});
			}
		}
	}

	function removeActions() {
		reader.providers.interfaceActions?.removeAction('action-copy-to-clipboard');
	}
</script>

<div class="container flex items-center justify-between">
	<div class="flex items-center"></div>

	<Button
		variant="default"
		on:click="{addActions}"
	>
		Register Zen Mode
	</Button>

	<Button
		variant="destructive"
		on:click="{removeActions}"
	>
		Unregister Zen Mode
	</Button>
</div>
