<script lang="ts">
	import { provideInterfaceActions } from '$lib/stores/interface-actions.svelte';
	import { provideInterfaceControls } from '$lib/stores/interface-controls.svelte';
	import { LibreReader } from '$lib/stores/reader.svelte';
	import { provideShortcuts } from '$lib/stores/shortcuts.svelte';
	import pluginEssentials from '@librereader/plugin-essentials';
	import pluginVimMode from '@librereader/plugin-vim-mode';
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import type { ILibreReader, LibreReaderParser } from 'librereader';
	import { onDestroy, onMount, setContext } from 'svelte';
	import { toast } from 'svelte-sonner';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderTweaks from './reader-tweaks.svelte';

	type Props = {
		parser: LibreReaderParser;
	};

	const { parser }: Props = $props();

	let reader = $state<ILibreReader>();
	let container = $state<HTMLElement>();
	let isLoadingNodes = $state(true);

	function handleNodesLoad() {
		isLoadingNodes = false;
	}

	function handleCopyToClipboard() {
		toast.info(`Text "${reader?.currentValue.trim()}" Copied to clipboard!`);
	}

	onMount(() => {
		reader = new LibreReader(parser, {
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
		reader.eventManager.on('plugin:essentials:copyToClipboard', handleCopyToClipboard);
	});

	onDestroy(() => {
		reader?.eventManager.off('nodes:loadAll', handleNodesLoad);
		reader?.eventManager.on('plugin:essentials:copyToClipboard', () => handleCopyToClipboard);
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
