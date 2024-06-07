<script lang="ts">
	import { getContext } from 'svelte';
	import type { ReaderStore } from '../stores/reader.svelte.js';
	import { Input } from './ui/input/index.js';
	import { Label } from './ui/label/index.js';

	const reader = getContext<ReaderStore>('reader');
</script>

<section class="flex justify-between items-center h-[60px]">
	<div class="flex items-center gap-4">
		<div>
			<Label>Words per minute</Label>
			<Input
				bind:value="{reader.options.wordsPerMinute}"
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
				bind:value="{reader.options.wordsPerCycle}"
				type="number"
				step="{1}"
				min="{1}"
				max="{5}"
				class="w-20"
			/>
		</div>

		<span> Font size 6xl </span>
	</div>
</section>
