<script lang="ts">
	import { Highlighted } from '$lib/components/highlighted/index.js';
	import { Button, buttonVariants } from '$lib/components/ui/button/index.js';
	import { copy } from '@svelte-put/copy';
	import { getContext } from 'svelte';
	import type { ReaderStore } from '../stores/reader.svelte.js';

	const reader = getContext<ReaderStore>('reader');
</script>

<div
	class="radial-background font-normal font-serif relative flex-1 bg-primary/03 border-2 border-primary/20 p-12 flex flex-wrap items-center justify-center gap-6 rounded-lg"
>
	{@render actions()}

	<Highlighted
		value="{reader.currentValue}"
		mode="{reader.options.highlightMode}"
	/>
</div>

{#snippet actions()}
	<div class="absolute top-4 right-4 flex bg-secondary rounded-lg overflow-hidden">
		<Button
			title="Manually save progress"
			variant="ghost"
			size="icon"
		>
			<div class="i-carbon:save size-5"></div>
			Save
		</Button>

		<Button
			title="Add to vocabulary list"
			variant="ghost"
			size="icon"
		>
			<div class="i-carbon:book size-5"></div>
			Add to vocabulary
		</Button>

		<Button
			title="Add annotation"
			variant="ghost"
			size="icon"
		>
			<div class="i-carbon:text-annotation-toggle size-5"></div>
			Add annotation
		</Button>

		<Button
			title="Bookmark snapshot"
			variant="ghost"
			size="icon"
		>
			<div class="i-carbon:bookmark size-5"></div>
			Bookmark
		</Button>

		<button
			title="Copy current text to clipboard"
			class="{buttonVariants({ variant: 'ghost', size: 'icon' })}"
			use:copy="{{ text: reader.currentValue }}"
			on:copied="{() => alert('Text copied to clipboard!')}"
		>
			<div class="i-carbon:copy size-5"></div>
			Copy
		</button>
	</div>
{/snippet}
