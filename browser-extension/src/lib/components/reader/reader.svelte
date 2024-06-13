<script lang="ts">
	import pluginVimMode from '@librereader/plugin-vim-mode';
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import {
		createProxiedReader,
		provideInterfaceControls,
		provideShortcuts,
		type LibreReader,
		type LibreReaderParser,
	} from 'librereader';
	import { onDestroy, onMount, setContext } from 'svelte';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';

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
			providers: [provideInterfaceControls(), provideShortcuts()],
			plugins: [
				pluginVimMode(),
				pluginZenMode({
					mountElement: container || document.body,
				}),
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

		<ReaderDisplay class="container my-12" />
		<ReaderControls />
	{/if}
</div>
