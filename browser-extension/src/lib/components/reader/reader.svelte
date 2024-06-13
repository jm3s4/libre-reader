<script lang="ts">
	import pluginEssentials from '@librereader/plugin-essentials';
	import pluginVimMode from '@librereader/plugin-vim-mode';
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import {
		createProxiedReader,
		provideInterfaceActions,
		provideInterfaceControls,
		provideShortcuts,
		type LibreReader,
		type LibreReaderParser,
	} from 'librereader';
	import { onDestroy, onMount, setContext } from 'svelte';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderTweaks from './reader-tweaks.svelte';

	type Props = {
		parser: LibreReaderParser;
	};

	const { parser }: Props = $props();

	let reader = $state<LibreReader>();
	let container = $state<HTMLElement>();
	let isLoadingNodes = $state(true);

	function handleNodesLoad() {
		isLoadingNodes = false;
	}

	onMount(() => {
		reader = createProxiedReader(parser, {
			providers: [provideInterfaceActions(), provideInterfaceControls(), provideShortcuts()],
			plugins: [
				pluginEssentials(),
				pluginZenMode({
					mountElement: container ?? document.body,
				}),
				pluginVimMode(),
			],
		});

		setContext('reader', reader);

		reader.eventManager.on('nodes:loadAll', handleNodesLoad);
	});

	onDestroy(() => {
		reader?.eventManager.off('nodes:loadAll', handleNodesLoad);
	});
</script>

<div
	bind:this="{container}"
	class="flex flex-col h-full overflow-hidden"
>
	{#if reader}
		Nodes loading: {isLoadingNodes}

		<ReaderTweaks />
		<ReaderDisplay />
		<ReaderControls />
	{/if}
</div>
