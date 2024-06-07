<script lang="ts">
	import { ReaderStore, type Hooks } from '$lib/stores/reader.svelte.js';
	import type { TextNode } from '$lib/types.js';
	import { shortcut, type ShortcutEventDetail } from '@svelte-put/shortcut';
	import { onMount, setContext } from 'svelte';
	import PlayerControls from './reader-controls.svelte';
	import PlayerDisplay from './reader-display.svelte';
	import PlayerProgress from './reader-progress.svelte';
	import PlayerSettings from './reader-settings.svelte';

	type Props = {
		nodes: TextNode[];
	} & Hooks;

	let {
		nodes = [],

		onInit,
		onPlay,
		onFinish,
		onNext,
		onPrev,
		onPause,
		onRepeat,
		onReset,
		onToggleRepeat,
		onToggleZenMode,
	}: Props = $props();

	const reader = new ReaderStore(
		nodes,
		{ highlightMode: 'all' },
		{
			onInit,
			onPlay,
			onFinish,
			onNext,
			onPrev,
			onPause,
			onRepeat,
			onReset,
			onToggleRepeat,
			onToggleZenMode,
		},
	);

	setContext('reader', reader);

	let playerContainer = $state<HTMLDivElement>();

	onMount(() => {
		if (playerContainer) {
			reader.zenModeElement = playerContainer;
		}
	});

	function handleShortcut(event: CustomEvent<ShortcutEventDetail>) {
		const keyboardEvent = event.detail.originalEvent;
		keyboardEvent.preventDefault();
	}

	function handleWheel(event: WheelEvent) {
		if (event.deltaY > 0) {
			reader.next();
		} else {
			reader.prev();
		}
	}
</script>

<svelte:window
	use:shortcut="{{
		trigger: {
			key: ' ',
			callback: () => reader.togglePlay(),
		},
	}}"
	on:shortcut="{handleShortcut}"
	onwheel="{handleWheel}"
/>

<div
	bind:this="{playerContainer}"
	class="cafe container flex flex-col h-full py-6 gap-y-6 overflow-hidden"
>
	<PlayerSettings />
	<PlayerDisplay />
	<PlayerProgress />
	<PlayerControls />
</div>
