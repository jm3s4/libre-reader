<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Toggle } from '$lib/components/ui/toggle';
	import type { PlayerStore } from '$lib/stores/player.svelte';
	import { getContext } from 'svelte';

	const player = getContext<PlayerStore>('player');
</script>

<section class="flex items-center justify-between">
	<div class="flex items-center justify-end gap-4 bg-secondary py-1 px-4 rounded-lg">
		<div class="i-vscode-icons:file-type-pdf2 size-8"></div>

		<div>
			<small class="block">
				Total words: {player.nodes.length + 1}
			</small>
			<small class="block">
				Estimated time: {player.estimatedReadingTime} min
			</small>
		</div>
	</div>

	<div class="flex items-center justify-end gap-2">
		<Button
			variant="ghost"
			size="icon"
			on:click="{() => player.prev()}"
		>
			<div class="i-carbon:skip-back size-4"></div>
		</Button>
		{#if player.isPlaying}
			<Button
				variant="secondary"
				size="icon"
				on:click="{() => player.pause()}"
			>
				<div class="i-carbon:pause-filled size-6"></div>
			</Button>
		{:else}
			<Button
				variant="secondary"
				size="icon"
				on:click="{() => player.play()}"
			>
				<div class="i-carbon:play-filled-alt size-6"></div>
			</Button>
		{/if}
		<Button
			variant="ghost"
			size="icon"
			on:click="{() => player.next()}"
		>
			<div class="i-carbon:skip-forward size-4"></div>
		</Button>
	</div>

	<div class="flex items-center justify-end gap-2">
		<Toggle
			variant="outline"
			class="w-10"
			on:click="{() => player.toggleZenMode()}"
		>
			<div class="i-noto:letter-z size-5 shrink-0"></div>
		</Toggle>
		<Toggle
			class="w-10"
			on:click="{() => player.toggleRepeat()}"
		>
			<div class="i-carbon:repeat size-5 shrink-0"></div>
		</Toggle>
		<Button
			variant="ghost"
			size="icon"
			on:click="{() => player.restart()}"
		>
			<div class="i-carbon:restart size-5"></div>
		</Button>
		<Button
			variant="ghost"
			size="icon"
			title="See Playlist"
		>
			<div class="i-carbon:list size-5"></div>
		</Button>
	</div>
</section>
