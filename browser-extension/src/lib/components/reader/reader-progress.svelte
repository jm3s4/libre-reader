<script lang="ts">
	import { computePosition, shift, type VirtualElement } from '@floating-ui/dom';
	import {
		currentChunks,
		followingChunks,
		precedingChunks,
		type LibreReader,
		type LibreReaderNode,
	} from '@libre-reader/core';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	let snapshotElement = $state<HTMLElement>();
	let progressElement = $state<HTMLElement>();

	let totalNodes = $state(reader.ctx.nodesList.size - 1);
	let currentCheckpoint = $state(reader.ctx.snapshot.checkpoint);
	let currentProgress = $derived((currentCheckpoint / totalNodes) * 100);

	let snapshotVisible = $state(false);
	let snapshotPosition = $state(0);
	let snapshot = $state({
		nodeId: 0,
		page: 0,
		text: {
			preceding: '',
			current: '',
			following: '',
		},
	});

	let isDragging = $state(false);

	// TODO: make this dynamic
	const CHAPTERS = ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5'];

	reader.eventManager.on('loadAllNodes', () => {
		totalNodes = reader.ctx.nodesList.size - 1;
	});

	reader.eventManager.on('context:update', () => {
		currentCheckpoint = reader.ctx.snapshot.checkpoint;
	});

	/**
	 * Calculates the checkpoint based on the client's X position within the progress bar.
	 * This function determines the relative position of a click or touch event within the progress bar
	 * element and returns an estimated checkpoint based on that.
	 *
	 * @param clientX The client's X position.
	 * @returns The calculated checkpoint index, bounded between 0 and the size of current nodes.
	 */
	function calculateCheckpointFromClientX(clientX: number) {
		if (!progressElement) {
			return 0;
		}

		const trackPosition = clientX - progressElement.getBoundingClientRect().left;
		const nodeWidth = progressElement.offsetWidth / totalNodes;
		const nodeIndex = trackPosition / nodeWidth;
		return Math.max(0, Math.min(Math.round(nodeIndex), totalNodes));
	}

	/**
	 * Updates the visible snapshot based on the current reader checkpoint with
	 * the current node ID, preceding and following text chunks and current text.
	 *
	 * @param checkpoint The current reader checkpoint that indicates the word index
	 */
	function updateSnapshot(checkpoint: number) {
		const nodes = currentChunks(reader);
		if (nodes.length === 0) {
			return;
		}

		const chunksToString = (nodeChunks: LibreReaderNode[]) => nodeChunks.map((node) => node.value).join(' ');

		const precedingNodes = precedingChunks(reader, { fromCheckpoint: checkpoint, size: 10 });
		const followingNodes = followingChunks(reader, { fromCheckpoint: checkpoint, size: 10 });

		snapshot = {
			nodeId: nodes[0].id,
			page: nodes[0].page || 0,
			text: {
				preceding: chunksToString(precedingNodes),
				current: chunksToString(nodes),
				following: chunksToString(followingNodes),
			},
		};
	}

	/**
	 * Updates the position of the snapshot element based on the client's X position.
	 *
	 * @param clientX The client's X position.
	 */
	function updateSnapshotPosition(clientX: number) {
		if (!snapshotElement) {
			return;
		}

		const virtualElement: VirtualElement = {
			getBoundingClientRect: () => ({
				width: 0,
				height: 0,
				top: 0,
				bottom: 0,
				right: clientX,
				left: clientX,
				y: 0,
				x: clientX,
			}),
		};

		computePosition(virtualElement, snapshotElement, {
			middleware: [shift({ padding: 12 })],
		}).then(({ x }) => {
			snapshotPosition = x;
		});
	}

	/**
	 * Handles the press event on the progress bar, starting a drag operation either by a click or touch event.
	 *
	 * @param event The mouse or touch event that triggered the press.
	 */
	function handlePress(event: MouseEvent | TouchEvent) {
		if (progressElement?.contains(event.target as Node)) {
			reader.pause();

			isDragging = true;
			snapshotVisible = false;
			reader.ctx.update((state) => ({
				...state,
				checkpoint: snapshot.nodeId,
			}));
		}
	}

	/**
	 * Handles the drag or hover events on the window, updating the reader checkpoint
	 * based on the client's X position if the progress bar slider is being dragged.
	 *
	 * @param event The mouse or touch event that triggered the drag.
	 */
	function handleMove(event: MouseEvent | TouchEvent) {
		const isHovering = progressElement?.contains(event.target as Node);
		if (!(isDragging || isHovering)) {
			snapshotVisible = false;
			return;
		}

		const clientX =
			window.TouchEvent && event instanceof TouchEvent ? event.touches[0].clientX : (event as MouseEvent).clientX;
		const checkpoint = calculateCheckpointFromClientX(clientX);

		updateSnapshot(checkpoint);
		updateSnapshotPosition(clientX);
		snapshotVisible = true;

		if (isDragging) {
			reader.pause();
			reader.ctx.update((state) => ({
				...state,
				checkpoint,
			}));
		}
	}

	/**
	 * Handles the release event on the window, ending a drag operation either by a click or touch event.
	 */
	function handleRelease() {
		isDragging = false;
		snapshotVisible = false;
	}
</script>

<svelte:window
	onmousedown="{handlePress}"
	ontouchstart="{handlePress}"
	onmousemove="{handleMove}"
	ontouchmove="{handleMove}"
	onmouseup="{handleRelease}"
	ontouchend="{handleRelease}"
/>

<div class="relative w-full h-5">
	{#if snapshotVisible}
		{@render snapshotFragment()}
	{/if}

	{@render progressFragment()}
</div>

{#snippet snapshotFragment()}
	<div
		bind:this="{snapshotElement}"
		class="absolute bottom-10 rounded shadow border-1 p-2 w-[350px] bg-popover"
		style="left: {snapshotPosition}px;"
	>
		<ul class="text-sm list-disc list-inside">
			<li>Page: {snapshot.page}</li>
			<li>Word: {snapshot.nodeId}</li>
		</ul>

		<p class="mt-6">
			{snapshot.text.preceding}
			<mark class="bg-primary text-black font-medium px-1">
				{snapshot.text.current}
			</mark>
			{snapshot.text.following}
		</p>
	</div>
{/snippet}

{#snippet progressFragment()}
	<div
		bind:this="{progressElement}"
		role="progressbar"
		class="relative flex w-full h-full items-center gap-0.5 overflow-hidden bg-accent/10 cursor-ew-resize select-none"
	>
		<!-- chapters -->
		<div class="absolute inset-y-0 w-full h-full grid grid-flow-col gap-1 pointer-events-none">
			{#each CHAPTERS as chapter}
				<div
					role="presentation"
					class="flex-1 grid place-items-center text-[10px] font-300 bg-accent leading-none whitespace-nowrap"
				>
					{chapter}
				</div>
			{/each}
		</div>

		<!-- slider -->
		<div
			class="absolute inset-y-0 h-full bg-primary/30 flex items-center justify-end"
			style="width: {currentProgress}%"
		>
			<span
				role="slider"
				class="w-5 h-full bg-foreground"
				aria-label="Slider control for reading progress"
				aria-valuetext="{currentCheckpoint.toString()}"
				aria-valuemin="0"
				aria-valuemax="100"
				aria-valuenow="{currentProgress}"
				tabindex="0"
			></span>
		</div>
	</div>
{/snippet}
