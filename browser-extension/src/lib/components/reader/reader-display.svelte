<script lang="ts">
	import { Button, buttonVariants } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import Icon from '@iconify/svelte';
	import type { LibreReader } from 'librereader';
	import { getContext, onDestroy } from 'svelte';

	type Props = {
		class?: string;
	};

	const { class: className }: Props = $props();

	const reader = getContext<LibreReader>('reader');

	let value = $state(reader.currentValue);

	function handleFirstBatchLoaded() {
		value = reader.currentValue;
	}

	function handleChange({ property }: { property: string }) {
		if (property === '_checkpoint') {
			value = reader.currentValue;
		}
	}

	reader.eventManager.on('nodes:loadFirstBatch', handleFirstBatchLoaded);
	reader.eventManager.on('change', handleChange);

	onDestroy(() => {
		reader.eventManager.off('nodes:loadFirstBatch', handleFirstBatchLoaded);
		reader.eventManager.off('change', handleChange);
	});
</script>

<div
	class="{cn(
		'radial-background font-normal font-serif relative flex-1 bg-primary/03 border-2 border-primary/20 p-12 flex flex-wrap items-center justify-center gap-6 rounded-lg',
		className,
	)}"
>
	{@render actions()}

	<span class="text-9xl leading-normal">
		{value}
	</span>
</div>

{#snippet actions()}
	<div class="font-sans absolute top-4 right-4 flex bg-secondary rounded-lg overflow-hidden">
		<Button
			title="Manually save progress"
			variant="ghost"
			size="icon"
		>
			<Icon
				icon="carbon:save"
				class="size-5"
			/>
		</Button>

		<Button
			title="Add to vocabulary list"
			variant="ghost"
			size="icon"
		>
			<Icon
				icon="carbon:book"
				class="size-5"
			/>
		</Button>

		<Button
			title="Add annotation"
			variant="ghost"
			size="icon"
		>
			<Icon
				icon="carbon:text-annotation-toggle"
				class="size-5"
			/>
		</Button>

		<Button
			title="Bookmark snapshot"
			variant="ghost"
			size="icon"
		>
			<Icon
				icon="carbon:bookmark"
				class="size-5"
			/>
		</Button>

		<button
			title="Copy current text to clipboard"
			class="{buttonVariants({ variant: 'ghost', size: 'icon' })}"
		>
			<Icon
				icon="carbon:copy"
				class="size-5"
			/>
		</button>
	</div>
{/snippet}
