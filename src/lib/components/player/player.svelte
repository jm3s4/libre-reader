<script lang="ts">
	import { PlayerStore } from '$lib/stores/player.svelte';
	import type { TextNode } from '$lib/types';
	import { shortcut, type ShortcutEventDetail } from '@svelte-put/shortcut';
	import { onMount, setContext } from 'svelte';
	import { toast } from 'svelte-sonner';
	import PlayerControls from './player-controls.svelte';
	import PlayerDisplay from './player-display.svelte';
	import PlayerProgress from './player-progress.svelte';
	import PlayerSettings from './player-settings.svelte';

	type Props = {
		nodes: TextNode[];
	};

	let { nodes = [] }: Props = $props();

	const player = new PlayerStore(
		nodes,
		{ highlightMode: 'all' },
		{
			onFinish: (player) => {
				toast.success('Finished!', {
					description: 'You have reached the end of the text.',
				});

				player.showConfetti();
			},
		},
	);

	setContext('player', player);

	let playerContainer = $state<HTMLDivElement>();

	onMount(() => {
		if (playerContainer) {
			player.zenModeElement = playerContainer;
		}
	});

	function handleShortcut(event: CustomEvent<ShortcutEventDetail>) {
		const keyboardEvent = event.detail.originalEvent;
		keyboardEvent.preventDefault();
	}

	function handleWheel(event: WheelEvent) {
		if (event.deltaY > 0) {
			player.next();
		} else {
			player.prev();
		}
	}
</script>

<svelte:window
	use:shortcut="{{
		trigger: {
			key: ' ',
			callback: () => {
				if (player.isPlaying && !player.isFinished) {
					player.pause();
				} else {
					player.play();
				}
			},
		},
	}}"
	on:shortcut="{handleShortcut}"
	onwheel="{handleWheel}"
/>

<div
	bind:this="{playerContainer}"
	class="container flex flex-col h-full py-6 gap-y-6 overflow-hidden"
>
	<PlayerSettings />
	<PlayerDisplay />
	<PlayerProgress />
	<PlayerControls />
</div>
