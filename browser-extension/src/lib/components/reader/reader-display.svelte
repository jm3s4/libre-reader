<script lang="ts">
	import { cn } from '$lib/utils';
	import type { LibreReader, LibreReaderNode, LibreReaderNodeId } from '@libre-reader/core';
	import DOMPurify from 'dompurify';
	import { getContext } from 'svelte';

	const PRECEDING_NODES_SIZE = 100;
	const FOLLOWING_NODES_SIZE = 100;

	const reader = getContext<LibreReader>('reader');

	const { precedingNodes: initialPrecedingNodes, followingNodes: initialFollowingNodes } =
		reader.generateAdjacentChunks(reader.ctx.state.checkpoint, {
			precedingNodesSize: 0,
			followingNodesSize: FOLLOWING_NODES_SIZE,
		});

	let value = $state(reader.currentValue);
	let precedingNodes = $state<LibreReaderNode[]>(initialPrecedingNodes);
	let followingNodes = $state<LibreReaderNode[]>(initialFollowingNodes);
	let updateTrigger = $state(0);

	function updateCheckpoint(nodeId: LibreReaderNodeId) {
		reader.ctx.update((state) => ({ ...state, checkpoint: nodeId }));
	}

	function updateValue() {
		value = reader.currentValue;

		({ precedingNodes, followingNodes } = reader.generateAdjacentChunks(reader.ctx.state.checkpoint, {
			precedingNodesSize: PRECEDING_NODES_SIZE,
			followingNodesSize: FOLLOWING_NODES_SIZE,
		}));

		// Force re-render on each update
		// This is necessary because:
		// 1. The displayMutations API can produce custom HTML
		// 2. These mutations may be altered by plugins
		// 3. Such updates won't change the primitive reader value
		// 4. Thus, we need to trigger a re-render even if the value hasn't changed
		updateTrigger++;
	}

	reader.eventManager.on('context:update', updateValue);
	reader.eventManager.on('enhancer:parameters:update', updateValue);
</script>

<section class="radial-background grid place-items-center w-full h-full rounded overflow-hidden">
	<div
		class="{cn('w-full h-full flex flex-col', {
			'font-serif tracking-wide': false,
		})}"
	>
		<div class="contextual-preceding">
			<div class="container inline-block mx-auto">
				{#each precedingNodes as { id, value }, index (id)}
					{@render contextualToken(id, value, index > precedingNodes.length / 2)}
				{/each}
			</div>
		</div>

		<div class="container inline-block mx-auto py-4 text-7xl leading-normal">
			{#key updateTrigger}
				{@html DOMPurify.sanitize(reader.api.displayMutations?.applyMutations(value) ?? value)}
			{/key}
		</div>

		<div class="contextual-following">
			<div class="container inline-block">
				{#each followingNodes as { id, value }, index (id)}
					{@render contextualToken(id, value, index < precedingNodes.length / 2)}
				{/each}
			</div>
		</div>
	</div>
</section>

{#snippet contextualToken(id, value, incrasedVisibility)}
	<span
		role="button"
		tabindex="0"
		data-libre-reader-node-id="{id}"
		class="{cn('hover:(cursor-pointer underline underline-primary text-foreground bg-primary/20)', {
			'text-muted-foreground': incrasedVisibility,
			'text-muted-foreground/60': !incrasedVisibility,
		})}"
		onclick="{() => updateCheckpoint(id)}"
		onkeypress="{(event) => event.key === 'Enter' && updateCheckpoint(id)}"
	>
		{value}
	</span>{' '}
{/snippet}

<style lang="postcss">
	:global([data-libre-reader-plugin-orp-highlight]) {
		@apply relative text-primary-500;
	}

	:global([data-libre-reader-plugin-orp-highlight]::before) {
		@apply content-[''] w-px h-[100px] absolute left-1/2 translate-x-[-50%] bottom-full bg-primary-500/80;
	}

	:global([data-libre-reader-plugin-orp-highlight]::after) {
		@apply content-[''] w-px h-[100px] absolute left-1/2 translate-x-[-50%] top-full bg-primary-500/80;
	}

	.contextual-preceding {
		@apply relative flex-1 text-lg overflow-hidden flex flex-col justify-end;

		&::before {
			@apply h-[80%] content-[''] absolute inset-x-0 top-0 pointer-events-none;
			@apply bg-gradient-to-b from-primary-950 via-primary-950/70 to-transparent;
		}
	}

	.contextual-following {
		@apply relative flex-1 text-lg overflow-hidden flex;

		&::after {
			@apply h-[80%] content-[''] absolute inset-x-0 bottom-0 pointer-events-none;
			@apply bg-gradient-to-b from-transparent via-primary-950/70 to-primary-950;
		}
	}
</style>
