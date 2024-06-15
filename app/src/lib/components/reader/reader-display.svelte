<script lang="ts">
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { cn } from '$lib/utils.ts';
	import DOMPurify from 'isomorphic-dompurify';
	import { getContext } from 'svelte';
	import ReaderActions from './reader-actions.svelte';

	const reader = getContext<LibreReaderStore>('reader');

	let value = $state(reader.currentValue);
	let actionsLeft = $state(reader.providers.interfaceActions?.actionsLeft);
	let actionsTop = $state(reader.providers.interfaceActions?.actionsTop);
	let actionsRight = $state(reader.providers.interfaceActions?.actionsRight);
	let actionsBottom = $state(reader.providers.interfaceActions?.actionsBottom);

	let options = $state(reader.providers.interfaceActions?.options);

	$effect(() => {
		value = reader.currentValue;
		actionsLeft = reader.providers.interfaceActions?.actionsBottom;
		actionsTop = reader.providers.interfaceActions?.actionsTop;
		actionsRight = reader.providers.interfaceActions?.actionsRight;
		actionsBottom = reader.providers.interfaceActions?.actionsBottom;
		options = reader.providers.interfaceActions?.options;
	});

	reader.eventManager.on('nodes:loadFirstBatch', () => {
		value = reader.currentValue;
	});
</script>

<section class="display my-5 radial-background bg-primary/01">
	<div
		class="{cn('display-actions-left', {
			'justify-start': options?.leftActionsAlignment === 'top',
			'justify-center': options?.leftActionsAlignment === 'center',
			'justify-end': options?.leftActionsAlignment === 'bottom',
			'bg-secondary/50': actionsLeft?.length,
		})}"
	>
		<ReaderActions actions="{actionsLeft ?? []}" />
	</div>

	<div
		class="{cn('display-actions-top', {
			'justify-start': options?.topActionsAlignment === 'left',
			'justify-center': options?.topActionsAlignment === 'center',
			'justify-end': options?.topActionsAlignment === 'right',
			'bg-secondary/50': actionsTop?.length,
		})}"
	>
		<ReaderActions actions="{actionsTop ?? []}" />
	</div>

	<div
		class="{cn('display-actions-right', {
			'justify-start': options?.rightActionsAlignment === 'top',
			'justify-center': options?.rightActionsAlignment === 'center',
			'justify-end': options?.rightActionsAlignment === 'bottom',
			'bg-secondary/50': actionsRight?.length,
		})}"
	>
		<ReaderActions actions="{actionsRight ?? []}" />
	</div>

	<div
		class="{cn('display-actions-bottom', {
			'justify-start': options?.bottomActionsAlignment === 'left',
			'justify-center': options?.bottomActionsAlignment === 'center',
			'justify-end': options?.bottomActionsAlignment === 'right',
			'bg-secondary/50': actionsBottom?.length,
		})}"
	>
		<ReaderActions actions="{actionsBottom ?? []}" />
	</div>

	<div class="display-actions-content">
		{#if reader.providers.interfaceDisplay}
			<span>{@html DOMPurify.sanitize(reader.providers.interfaceDisplay.process(value))}</span>
		{:else}
			<span>{value}</span>
		{/if}
	</div>
</section>

<style lang="postcss">
	.display {
		display: grid;
		grid-template-areas:
			'top top top'
			'left content right'
			'bottom bottom bottom';
		grid-template-columns: auto 1fr auto;
		grid-template-rows: auto 1fr auto;
		@apply w-full h-full;
		@apply shadow border rounded overflow-hidden;
	}

	.display-actions-left {
		grid-area: left;
		@apply h-0 min-h-full flex flex-col overflow-auto;
	}

	.display-actions-top {
		grid-area: top;
		@apply flex flex-nowrap items-center overflow-auto;
	}

	.display-actions-right {
		grid-area: right;
		@apply h-0 min-h-full flex flex-col overflow-auto;
	}

	.display-actions-bottom {
		grid-area: bottom;
		@apply flex flex-nowrap items-center overflow-auto;
	}

	.display-actions-content {
		grid-area: content;
		@apply text-9xl leading-normal whitespace-nowrap;
		@apply grid place-items-center;
	}
</style>
