<script lang="ts">
	import { getContext } from 'svelte';
	import type { ReaderStore } from '../stores/reader.svelte.js';

	const reader = getContext<ReaderStore>('reader');

	let snapshotBefore = $state('');
	let snapshot = $state('');
	let snapshotAfter = $state('');
	let snapshotPosition = $state('0%');

	function handleMousemove(event: MouseEvent) {
		const rect = (event.target as HTMLInputElement)?.getBoundingClientRect();
		const x = event.clientX - rect.left;
		const percent = x / rect.width;
		const index = Math.min(Math.round(percent * reader.nodes.length), reader.nodes.length - 1);

		snapshotBefore = reader.nodes
			.slice(index - 10, index)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshot = reader.nodes
			.slice(index, index + reader.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotAfter = reader.nodes
			.slice(index + reader.options.wordsPerCycle, index + reader.options.wordsPerCycle + 10)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotPosition = `${percent * 95}%`;
	}

	function handleMouseleave() {
		snapshot = '';
	}
</script>

<div class="relative">
	<input
		class="w-full"
		bind:value="{reader.checkpoint}"
		type="range"
		step="{reader.options.wordsPerCycle}"
		min="0"
		max="{Math.floor((reader.nodes.length - 1) / reader.options.wordsPerCycle) * reader.options.wordsPerCycle}"
		list="wordsList"
		onmousemove="{handleMousemove}"
		onmouseleave="{handleMouseleave}"
	/>
	<datalist id="wordsList">
		{#each reader.nodes as node (node.id)}
			{#if node.id % reader.options.wordsPerCycle === 0}
				<option
					value="{node.id}"
					label="{reader.nodes
						.slice(node.id, node.id + reader.options.wordsPerCycle)
						.map((n) => n.value)
						.join(' ')}"
				></option>
			{/if}
		{/each}
	</datalist>

	{#if snapshot}
		<div
			class="absolute bottom-6 bg-accent p-2 rounded-lg border shadow-xl max-w-[300px]"
			style:left="{snapshotPosition}"
		>
			<span class="opacity-80">{snapshotBefore}</span>
			<strong class="text-primary text-xl">{snapshot}</strong>
			<span class="opacity-80">{snapshotAfter}</span>
		</div>
	{/if}
</div>
