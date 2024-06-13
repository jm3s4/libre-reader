<script lang="ts">
	import { cn } from '$lib/utils';
	import type { LibreReader } from 'librereader';
	import { getContext, onDestroy } from 'svelte';
	import ReaderActions from './reader-actions.svelte';

	const reader = getContext<LibreReader>('reader');

	let value = $state(reader.currentValue);
	let actionsLeft = $state(reader.providers.interfaceActions?.actionsLeft);
	let actionsTop = $state(reader.providers.interfaceActions?.actionsTop);
	let actionsRight = $state(reader.providers.interfaceActions?.actionsRight);
	let actionsBottom = $state(reader.providers.interfaceActions?.actionsBottom);

	let options = $state(reader.providers.interfaceActions?.options);

	reader.effect(() => {
		value = reader.currentValue;
	});

	function handleValue() {
		value = reader.currentValue;
	}

	function handleActions() {
		({ actionsLeft, actionsTop, actionsRight, actionsBottom, options } = reader.providers.interfaceActions ?? {});
	}

	reader.eventManager.on('nodes:loadFirstBatch', handleValue);
	reader.eventManager.on('change', handleActions);

	onDestroy(() => {
		reader.eventManager.off('nodes:loadFirstBatch', handleValue);
		reader.eventManager.off('change', handleActions);
	});
</script>

<div class="container h-full my-12">
	<div class="display radial-background border">
		<div
			class="{cn('display-actions-left bg-red', {
				'justify-start': options?.leftActionsAlignment === 'top',
				'justify-center': options?.leftActionsAlignment === 'center',
				'justify-end': options?.leftActionsAlignment === 'bottom',
			})}"
		>
			<ReaderActions actions="{actionsLeft ?? []}" />
		</div>

		<div
			class="{cn('display-actions-top bg-yellow', {
				'justify-start': options?.topActionsAlignment === 'left',
				'justify-center': options?.topActionsAlignment === 'center',
				'justify-end': options?.topActionsAlignment === 'right',
			})}"
		>
			<ReaderActions actions="{actionsTop ?? []}" />
		</div>

		<div
			class="{cn('display-actions-right bg-green', {
				'justify-start': options?.rightActionsAlignment === 'top',
				'justify-center': options?.rightActionsAlignment === 'center',
				'justify-end': options?.rightActionsAlignment === 'bottom',
			})}"
		>
			<ReaderActions actions="{actionsRight ?? []}" />
		</div>

		<div
			class="{cn('display-actions-bottom bg-blue', {
				'justify-start': options?.bottomActionsAlignment === 'left',
				'justify-center': options?.bottomActionsAlignment === 'center',
				'justify-end': options?.bottomActionsAlignment === 'right',
			})}"
		>
			<ReaderActions actions="{actionsBottom ?? []}" />
		</div>

		<div class="display-actions-content">
			{value}
		</div>
	</div>
</div>

<style lang="postcss">
	.display {
		display: grid;
		/* prettier-ignore */
		grid-template-areas: 
			"top top top"
			"left content right"
			"bottom bottom bottom";

		grid-template-columns: 44px 1fr 44px;
		grid-template-rows: 36px 1fr 36px;
		@apply w-full h-full;
	}

	.display-actions-left {
		grid-area: left;
		@apply h-0 min-h-full flex flex-col overflow-auto;
	}

	.display-actions-top {
		grid-area: top;
		@apply flex flex-nowrap overflow-auto;
	}

	.display-actions-right {
		grid-area: right;
		@apply h-0 min-h-full flex flex-col overflow-auto;
	}

	.display-actions-bottom {
		grid-area: bottom;
		@apply flex flex-nowrap overflow-auto;
	}

	.display-actions-content {
		grid-area: content;
		@apply text-9xl leading-normal;
		@apply grid place-items-center;
	}
</style>
