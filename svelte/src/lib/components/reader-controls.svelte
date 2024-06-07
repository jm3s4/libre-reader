<script lang="ts">
	import { getContext } from 'svelte';
	import type { ReaderStore } from '../stores/reader.svelte.js';
	import { Button } from './ui/button/index.js';
	import { Toggle } from './ui/toggle/index.js';

	const reader = getContext<ReaderStore>('reader');
</script>

<section class="flex items-center justify-between">
	{@render controlsLeft()}
	{@render controlsMiddle()}
	{@render controlsRight()}
</section>

{#snippet controlsLeft()}
	<div class="flex items-center justify-end gap-4 bg-secondary py-1 px-4 rounded-lg">
		<div class="i-vscode-icons:file-type-pdf2 size-8"></div>

		<div>
			<small class="block">
				Total words: {reader.nodes.length + 1}
			</small>
			<small class="block">
				Estimated time: {reader.estimatedReadingTime} min
			</small>
		</div>
	</div>
{/snippet}

{#snippet controlsMiddle()}
	<div class="flex items-center justify-end gap-2">
		<Button
			title="Previous"
			variant="ghost"
			size="icon"
			on:click="{() => reader.prev()}"
		>
			<div class="i-carbon:skip-back size-4"></div>
			Previous
		</Button>
		{#if reader.isPlaying}
			<Button
				title="Pause"
				variant="secondary"
				size="icon"
				on:click="{() => reader.pause()}"
			>
				<div class="i-carbon:pause-filled size-6"></div>
				Pause
			</Button>
		{:else}
			<Button
				title="Play"
				variant="secondary"
				size="icon"
				on:click="{() => reader.play()}"
			>
				<div class="i-carbon:play-filled-alt size-6"></div>
				Play
			</Button>
		{/if}
		<Button
			title="Next"
			variant="ghost"
			size="icon"
			on:click="{() => reader.next()}"
		>
			<div class="i-carbon:skip-forward size-4"></div>
			Next
		</Button>
	</div>
{/snippet}

{#snippet controlsRight()}
	<div class="flex items-center justify-end gap-2">
		<Toggle
			title="Toggle Zen Mode"
			variant="outline"
			class="w-10"
			on:click="{() => reader.toggleZenMode()}"
		>
			<div class="i-noto:letter-z size-5 shrink-0"></div>
			Toggle Zen Mode
		</Toggle>
		<Toggle
			title="Toggle Repeat"
			class="w-10"
			on:click="{() => reader.toggleRepeat()}"
		>
			<div class="i-carbon:repeat size-5 shrink-0"></div>
			Toggle Repeat
		</Toggle>
		<Button
			title="Restart"
			variant="ghost"
			size="icon"
			on:click="{() => reader.restart()}"
		>
			<div class="i-carbon:restart size-5"></div>
			Restart
		</Button>
		<Button
			title="See Playlist"
			variant="ghost"
			size="icon"
		>
			<div class="i-carbon:list size-5"></div>
			See Playlist
		</Button>
	</div>
{/snippet}
