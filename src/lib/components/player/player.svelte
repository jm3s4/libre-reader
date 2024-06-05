<script lang="ts">
	import { SwitchMode } from '$lib/components/switch-mode';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Toggle } from '$lib/components/ui/toggle';
	import { PlayerStore } from '$lib/stores/player.svelte';
	import type { TextNode } from '$lib/types';
	import { onMount, setContext } from 'svelte';

	type Props = {
		nodes: TextNode[];
	};

	let { nodes = [] }: Props = $props();

	const playerStore = new PlayerStore(nodes);

	setContext('player', playerStore);

	let playerContainer = $state<HTMLDivElement>();

	onMount(() => {
		if (playerContainer) {
			playerStore.zenModeElement = playerContainer;
		}
	});

	function highlightMiddleCharacter(value: string) {
		let middleIndex = Math.floor(value.length / 2);
		let middleChar = value[middleIndex] || '';

		// If the middle character is a space, decrement the index to get the previous character.
		if (middleChar.trim() === '') {
			middleIndex--;
			middleChar = value[middleIndex] || '';
		}

		// If the middle character is a punctuation character (such as . , ; ! ? etc.), decrement the index to get the previous character.
		if (/\p{P}/gu.test(middleChar.trim())) {
			middleIndex--;
			middleChar = value[middleIndex] || '';
		}

		const highlighted = `<span class="text-primary">${middleChar}</span>`;
		return value.substring(0, middleIndex) + highlighted + value.substring(middleIndex + 1);
	}

	function displayActive() {
		const words = nodes
			.slice(playerStore.checkpoint, playerStore.checkpoint + playerStore.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');

		if (playerStore.options.highlightMode === 'single') {
			return `<span class="text-8xl leading-normal">${highlightMiddleCharacter(words)}</span>`;
		}

		if (playerStore.options.highlightMode === 'all') {
			const highlightedWords = words
				.split(' ')
				.filter(Boolean)
				.map((word) => highlightMiddleCharacter(word));
			return `<span class="text-8xl leading-normal">${highlightedWords.join(' ')}</span>`;
		}

		return `<span class="text-8xl leading-normal">${words}</span>`;
	}

	let snapshotBefore = $state('');
	let snapshot = $state('');
	let snapshotAfter = $state('');
	let snapshotPosition = $state('0%');

	function handleMousemove(event: MouseEvent) {
		const rect = (event.target as HTMLInputElement)?.getBoundingClientRect();
		const x = event.clientX - rect.left;
		const percent = x / rect.width;
		const index = Math.min(Math.round(percent * nodes.length), nodes.length - 1);

		snapshotBefore = nodes
			.slice(index - 10, index)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshot = nodes
			.slice(index, index + playerStore.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotAfter = nodes
			.slice(index + playerStore.options.wordsPerCycle, index + playerStore.options.wordsPerCycle + 10)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotPosition = `${percent * 95}%`;
	}

	function handleMouseleave() {
		snapshot = '';
	}

	function handleWheel(event: WheelEvent) {
		if (event.deltaY > 0) {
			playerStore.next();
		} else {
			playerStore.prev();
		}
	}
</script>

<svelte:window onwheel="{handleWheel}" />

<div
	bind:this="{playerContainer}"
	class="container flex flex-col h-full py-6 gap-y-6 overflow-hidden"
>
	{@render playerSettings()}
	{@render playerDisplay()}
	{@render playerControls()}
</div>

{#snippet playerSettings()}
	<section class="flex justify-between items-center h-[60px]">
		<div class="flex items-center gap-4">
			<div>
				<Label>Words per minute</Label>
				<Input
					bind:value="{playerStore.options.wordsPerMinute}"
					type="number"
					step="{25}"
					min="{25}"
					max="{2000}"
					class="w-20"
				/>
			</div>

			<div>
				<Label>Words per cycle</Label>
				<Input
					bind:value="{playerStore.options.wordsPerCycle}"
					type="number"
					step="{1}"
					min="{1}"
					max="{5}"
					class="w-20"
				/>
			</div>

			<span> Font size 6xl </span>
		</div>

		<div class="flex items-center">
			<SwitchMode variant="outline" />
		</div>
	</section>
{/snippet}

{#snippet playerDisplay()}
	<section
		class="flex-1 bg-primary/03 border-2 border-primary/20 p-12 flex flex-wrap items-center justify-center gap-6 rounded-lg"
	>
		{@html displayActive()}
	</section>
{/snippet}

{#snippet playerProgressBar()}
	<div class="relative">
		<input
			class="w-full"
			bind:value="{playerStore.checkpoint}"
			type="range"
			step="{playerStore.options.wordsPerCycle}"
			min="0"
			max="{Math.floor((nodes.length - 1) / playerStore.options.wordsPerCycle) *
				playerStore.options.wordsPerCycle}"
			list="wordsList"
			onmousemove="{handleMousemove}"
			onmouseleave="{handleMouseleave}"
		/>
		<datalist id="wordsList">
			{#each nodes as node (node.id)}
				{#if node.id % playerStore.options.wordsPerCycle === 0}
					<option
						value="{node.id}"
						label="{nodes
							.slice(node.id, node.id + playerStore.options.wordsPerCycle)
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
				<span>{snapshotBefore}</span>
				<strong class="text-primary text-xl">{snapshot}</strong>
				<span>{snapshotAfter}</span>
			</div>
		{/if}
	</div>
{/snippet}

{#snippet playerControls()}
	<section class="flex flex-col gap-4">
		{@render playerProgressBar()}

		<div class="flex items-center justify-between">
			<div class="flex items-center justify-end gap-4 bg-secondary py-1 px-4 rounded-lg">
				<div class="i-vscode-icons:file-type-pdf2 size-8"></div>

				<div>
					<small class="block">
						Total words: {nodes.length + 1}
					</small>
					<small class="block">
						Estimated time: {playerStore.estimatedReadingTime} min
					</small>
				</div>
			</div>

			<div class="flex items-center justify-end gap-2">
				<Button
					variant="ghost"
					size="icon"
					on:click="{() => playerStore.prev()}"
				>
					<div class="i-carbon:skip-back size-4"></div>
				</Button>
				{#if playerStore.isPlaying}
					<Button
						variant="secondary"
						size="icon"
						on:click="{() => playerStore.pause()}"
					>
						<div class="i-carbon:pause-filled size-6"></div>
					</Button>
				{:else}
					<Button
						variant="secondary"
						size="icon"
						on:click="{() => playerStore.play()}"
					>
						<div class="i-carbon:play-filled-alt size-6"></div>
					</Button>
				{/if}
				<Button
					variant="ghost"
					size="icon"
					on:click="{() => playerStore.next()}"
				>
					<div class="i-carbon:skip-forward size-4"></div>
				</Button>
			</div>

			<div class="flex items-center justify-end gap-2">
				<Toggle
					variant="outline"
					class="w-10"
					on:click="{() => playerStore.toggleZenMode()}"
				>
					<div class="i-noto:letter-z size-5 shrink-0"></div>
				</Toggle>
				<Toggle
					class="w-10"
					on:click="{() => playerStore.toggleRepeat()}"
				>
					<div class="i-carbon:repeat size-5 shrink-0"></div>
				</Toggle>
				<Button
					variant="ghost"
					size="icon"
					on:click="{() => playerStore.restart()}"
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
		</div>
	</section>
{/snippet}
