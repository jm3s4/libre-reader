<script lang="ts">
	import { provideActions } from '$lib/stores/provider-actions.svelte';
	import { provideControls } from '$lib/stores/provider-controls.svelte';
	import { provideDisplay } from '$lib/stores/provider-display.svelte';
	import { providePluginParameters } from '$lib/stores/provider-plugin-parameters.svelte';
	import { provideShortcuts } from '$lib/stores/provider-shortcuts.svelte';
	import { LibreReaderStore } from '$lib/stores/reader.svelte';
	import pluginEssentials from '@librereader/plugin-essentials';
	import pluginORP from '@librereader/plugin-orp';
	import pluginVimMode from '@librereader/plugin-vim-mode';
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import type { LibreReaderParser } from 'librereader';
	import { onDestroy, onMount, setContext } from 'svelte';
	import { toast } from 'svelte-sonner';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderHeader from './reader-header.svelte';
	import ReaderProgress from './reader-progress.svelte';

	type Props = {
		parser: LibreReaderParser;
	};

	const { parser }: Props = $props();

	let reader = $state<LibreReaderStore>();
	let container = $state<HTMLElement>();
	let isLoadingNodes = $state(true);

	function handleNodesLoad() {
		isLoadingNodes = false;
	}

	function handleCopyToClipboard() {
		toast.info(`Text "${reader?.currentValue.trim()}" copied to clipboard!`);
	}

	onMount(() => {
		reader = new LibreReaderStore(parser, {
			providers: [
				provideDisplay(),
				provideActions(),
				provideControls(),
				provideShortcuts(),
				providePluginParameters(),
			],
			plugins: [
				pluginEssentials(),
				pluginORP(),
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
		<div class="container h-full flex flex-col">
			<ReaderHeader />
			<ReaderDisplay />
		</div>		
		<ReaderProgress />
		<ReaderControls />
	{/if}
</div>
