<script lang="ts">
	import type { PlayerStore } from '$lib/stores/player.svelte';
	import { getContext } from 'svelte';

	const player = getContext<PlayerStore>('player');

	let snapshotBefore = $state('');
	let snapshot = $state('');
	let snapshotAfter = $state('');
	let snapshotPosition = $state('0%');

	function handleMousemove(event: MouseEvent) {
		const rect = (event.target as HTMLInputElement)?.getBoundingClientRect();
		const x = event.clientX - rect.left;
		const percent = x / rect.width;
		const index = Math.min(Math.round(percent * player.nodes.length), player.nodes.length - 1);

		snapshotBefore = player.nodes
			.slice(index - 10, index)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshot = player.nodes
			.slice(index, index + player.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotAfter = player.nodes
			.slice(index + player.options.wordsPerCycle, index + player.options.wordsPerCycle + 10)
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
		bind:value="{player.checkpoint}"
		type="range"
		step="{player.options.wordsPerCycle}"
		min="0"
		max="{Math.floor((player.nodes.length - 1) / player.options.wordsPerCycle) * player.options.wordsPerCycle}"
		list="wordsList"
		onmousemove="{handleMousemove}"
		onmouseleave="{handleMouseleave}"
	/>
	<datalist id="wordsList">
		{#each player.nodes as node (node.id)}
			{#if node.id % player.options.wordsPerCycle === 0}
				<option
					value="{node.id}"
					label="{player.nodes
						.slice(node.id, node.id + player.options.wordsPerCycle)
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
