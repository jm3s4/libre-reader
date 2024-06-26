<script lang="ts">
	import { cn } from '$lib/utils';
	import type { LibreReader, LibreReaderNode } from '@libre-reader/core';
	import DOMPurify from 'dompurify';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	const { precedingNodes: _precedingNodes, followingNodes: _followingNodes } = reader.generateAdjacentChunks(
		reader.ctx.state.checkpoint,
		{
			precedingNodesSize: 0,
			followingNodesSize: 20,
		},
	);

	let value = $state(reader.currentValue);
	let precedingNodes = $state<LibreReaderNode[]>(_precedingNodes);
	let followingNodes = $state<LibreReaderNode[]>(_followingNodes);
	let updateTrigger = $state(0);

	const updateValue = () => {
		value = reader.currentValue;

		({ precedingNodes, followingNodes } = reader.generateAdjacentChunks(reader.ctx.state.checkpoint, {
			precedingNodesSize: 20,
			followingNodesSize: 20,
		}));

		// Force re-render on each update
		// This is necessary because:
		// 1. The displayMutations API can produce custom HTML
		// 2. These mutations may be altered by plugins
		// 3. Such updates won't change the primitive reader value
		// 4. Thus, we need to trigger a re-render even if the value hasn't changed
		updateTrigger++;
	};

	reader.eventManager.on('context:update', updateValue);
	reader.eventManager.on('enhancer:parameters:update', updateValue);
</script>

<section class="radial-background w-full h-full shadow border rounded overflow-hidden my-5 bg-primary/01">
	<div
		class="{cn('h-full inline-flex flex-col', {
			'font-serif tracking-wide': true,
		})}"
	>
		<div class="flex-1 inline-flex">
			{#each precedingNodes as node}
				<span class="text-lg">{node.value}</span>
			{/each}
		</div>

		<div class="text-7xl leading-normal whitespace-nowrap">
			{#key updateTrigger}
				{@html DOMPurify.sanitize(reader.api.displayMutations?.applyMutations(value) ?? value)}
			{/key}
		</div>

		<div class="flex-1 inline-block">
			{#each followingNodes as node}
				<span class="text-lg">{node.value}</span>
			{/each}
		</div>
	</div>
</section>

<style lang="postcss">
	:global([data-libre-reader-plugin-orp-highlight]) {
		@apply text-primary;
	}
</style>
