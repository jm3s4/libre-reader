<script lang="ts">
	import { SwitchMode } from '$lib/components/switch-mode';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Toggle } from '$lib/components/ui/toggle';
	import { sleep } from '$lib/sleep';
	import type { TextNode } from '$lib/types';
	import confetti from 'canvas-confetti';
	import { toast } from 'svelte-sonner';

	type Props = {
		nodes: TextNode[];
		wordsPerMinute?: number;
		wordsAtATime?: number;
		highlightMode?: 'none' | 'single' | 'all';
	};

	// biome-ignore lint/style/useConst: <explanation>
	let {
		nodes = [],
		wordsPerMinute = $bindable(300),
		wordsAtATime = $bindable(1),
		highlightMode = $bindable('single'),
	}: Props = $props();

	let active = $state<number>(0);
	let isPlaying = $state<boolean>(false);
	let isFinished = $state<boolean>(false);
	let isRepeating = $state<boolean>(false);

	const estimatedTime = $derived(((nodes.length + 1) / (wordsPerMinute * wordsAtATime)).toFixed(2));

	$effect(() => {
		if (isFinished) {
			toast.success('Finished!', {
				description: 'You have reached the end of the text.',
			});

			confetti({
				particleCount: 100,
				scalar: 1.2,
				spread: 360,
				origin: { y: 0 },
			});
		}
	});

	async function play() {
		if (isFinished) {
			active = -1;
		}

		isPlaying = true;
		isFinished = false;

		while (isPlaying) {
			const node = next();
			if (!node) {
				if (isRepeating) {
					active = -1;
					continue;
				}

				isPlaying = false;
				isFinished = true;
				break;
			}

			await sleep((60 / wordsPerMinute) * 1000 * wordsAtATime);
		}
	}

	function pause() {
		isPlaying = false;
	}

	function prev(): TextNode | undefined {
		if (active - wordsAtATime < 0) {
			return undefined;
		}

		active -= wordsAtATime;
		return nodes[active];
	}

	function next(): TextNode | undefined {
		if (active + wordsAtATime > nodes.length - 1) {
			return undefined;
		}

		active += wordsAtATime;
		return nodes[active];
	}

	function repeat() {
		isRepeating = !isRepeating;
	}

	function restart() {
		isPlaying = false;
		isFinished = false;
		active = 0;
	}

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
			.slice(active, active + wordsAtATime)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');

		if (highlightMode === 'single') {
			return `<span class="text-8xl leading-normal">${highlightMiddleCharacter(words)}</span>`;
		}

		if (highlightMode === 'all') {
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
			.slice(index, index + wordsAtATime)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
		snapshotAfter = nodes
			.slice(index + wordsAtATime, index + wordsAtATime + 10)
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
			next();
		} else {
			prev();
		}
	}
</script>

<svelte:window onwheel="{handleWheel}" />

<div class="container flex flex-col h-full py-6 gap-y-6 overflow-hidden">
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
					bind:value="{wordsPerMinute}"
					type="number"
					step="{25}"
					min="{25}"
					max="{2000}"
					class="w-20"
				/>
			</div>

			<div>
				<Label>Words at a time</Label>
				<Input
					bind:value="{wordsAtATime}"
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
			bind:value="{active}"
			type="range"
			step="{wordsAtATime}"
			min="0"
			max="{Math.floor((nodes.length - 1) / wordsAtATime) * wordsAtATime}"
			list="wordsList"
			onmousemove="{handleMousemove}"
			onmouseleave="{handleMouseleave}"
		/>
		<datalist id="wordsList">
			{#each nodes as node (node.id)}
				{#if node.id % wordsAtATime === 0}
					<option
						value="{node.id}"
						label="{nodes
							.slice(node.id, node.id + wordsAtATime)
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
						Estimated time: {estimatedTime} min
					</small>
				</div>
			</div>

			<div class="flex items-center justify-end gap-2">
				<Button
					variant="ghost"
					size="icon"
					on:click="{prev}"
				>
					<div class="i-carbon:skip-back size-4"></div>
				</Button>
				{#if !isPlaying}
					<Button
						variant="secondary"
						size="icon"
						on:click="{play}"
					>
						<div class="i-carbon:play-filled-alt size-6"></div>
					</Button>
				{:else}
					<Button
						variant="secondary"
						size="icon"
						on:click="{pause}"
					>
						<div class="i-carbon:pause-filled size-6"></div>
					</Button>
				{/if}
				<Button
					variant="ghost"
					size="icon"
					on:click="{next}"
				>
					<div class="i-carbon:skip-forward size-4"></div>
				</Button>
			</div>

			<div class="flex items-center justify-end gap-2">
				<Toggle
					class="w-10"
					on:click="{repeat}"
				>
					<div class="i-carbon:repeat size-5 shrink-0"></div>
				</Toggle>
				<Button
					variant="ghost"
					size="icon"
					on:click="{restart}"
				>
					<div class="i-carbon:restart size-5"></div>
				</Button>
				<Button
					variant="ghost"
					size="icon"
				>
					<div class="i-carbon:maximize size-5"></div>
				</Button>
				<Button
					variant="ghost"
					size="icon"
				>
					<div class="i-carbon:caret-up size-5"></div>
				</Button>
			</div>
		</div>
	</section>
{/snippet}
