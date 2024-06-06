<script lang="ts">
	import { SwitchMode } from '$lib/components/switch-mode';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import type { PlayerStore } from '$lib/stores/player.svelte';
	import { getContext } from 'svelte';

	const player = getContext<PlayerStore>('player');
</script>

<section class="flex justify-between items-center h-[60px]">
	<div class="flex items-center gap-4">
		<div>
			<Label>Words per minute</Label>
			<Input
				bind:value="{player.options.wordsPerMinute}"
				type="number"
				step="{25}"
				min="{25}"
				max="{2000}"
				class="w-20"
			/>
		</div>

		<div>
			<Label>Words per cycle</Label>
			<Input
				bind:value="{player.options.wordsPerCycle}"
				type="number"
				step="{1}"
				min="{1}"
				max="{5}"
				class="w-20"
			/>
		</div>

		<span> Font size 6xl </span>
	</div>

	<div class="flex items-center">
		<SwitchMode variant="outline" />
	</div>
</section>
