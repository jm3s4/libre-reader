<script lang="ts">
	import type { LibreReader } from 'librereader';
	import { getContext, onMount } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	let nodes = $state(reader.nodesList);
	let value = $state(reader.checkpoint);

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

	$effect(() => {
		value = reader.checkpoint;
	});

	onMount(() => {
		const loadAllNodesHandler = () => {
			nodes = reader.nodesList;
		};

		reader.eventManager.on('nodes:loadAll', loadAllNodesHandler);

		return () => {
			reader.eventManager.off('nodes:loadAll', loadAllNodesHandler);
		};
	});

	function updateSnapshot(checkpoint: number) {
		const nodes = reader.generateNodeChunks(checkpoint);

		if (nodes.length === 0) {
			snapshotVisible = false;
			return;
		}

		const current = nodes.map((node) => node.value).join(' ') ?? '';

		const { precedingNodes, followingNodes } = reader.generateAdjacentNodeChunks(checkpoint);
		const preceding = precedingNodes.map((node) => node.value).join(' ') ?? '';
		const following = followingNodes.map((node) => node.value).join(' ') ?? '';

		snapshot = {
			nodeId: nodes[0].id,
			page: nodes[0].page,
			text: {
				preceding,
				current,
				following,
			},
		};
	}

	function handleRangeMouseMove(event: MouseEvent) {
		const range = event.target as HTMLInputElement;
		const rangeMax = Number(range.max);
		const rangeWidth = range.offsetWidth;

		const hoverPosition = event.offsetX;
		const nodeWidth = rangeWidth / rangeMax;
		const nodeIndex = hoverPosition / nodeWidth;

		const checkpoint = Math.round(nodeIndex);

		updateSnapshot(checkpoint);
		snapshotVisible = true;
		snapshotPosition = hoverPosition;
	}

	function handleRangeMouseLeave() {
		snapshotVisible = false;
	}

	function handleRangeInput() {
		reader.pause();

		snapshotVisible = false;

		value = snapshot.nodeId;
		reader.checkpoint = snapshot.nodeId;
	}
</script>

<div class="relative w-full">
	{#if snapshotVisible}
		<div
			class="absolute bottom-10 rounded border-4 p-2 min-w-[200px] max-w-[350px] bg-accent"
			style="left: {snapshotPosition}px;"
		>
			<div class="text-2xl">{snapshot.page}</div>

			<p>
				{snapshot.text.preceding}
				<strong class="text-primary text-2xl">
					{snapshot.text.current}
				</strong>
				{snapshot.text.following}
			</p>
		</div>
	{/if}

	<input
		class="w-full"
		type="range"
		bind:value
		min="0"
		max="{reader.nodesList.size - 1}"
		step="1"
		onmousemove="{handleRangeMouseMove}"
		onmouseleave="{handleRangeMouseLeave}"
		oninput="{handleRangeInput}"
	/>
</div>
