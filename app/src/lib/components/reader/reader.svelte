<script lang="ts">
	import { provideActions } from '$lib/stores/provider-actions.svelte';
	import { provideControls } from '$lib/stores/provider-controls.svelte';
	import { provideDisplay } from '$lib/stores/provider-display.svelte';
	import { providePluginParameters } from '$lib/stores/provider-plugin-parameters.svelte';
	import { provideShortcuts } from '$lib/stores/provider-shortcuts.svelte';
	import { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { Parser } from '@librereader/parser-txt';
	import pluginEssentials from '@librereader/plugin-essentials';
	import pluginORP from '@librereader/plugin-orp';
	import pluginVimMode from '@librereader/plugin-vim-mode';
	import pluginZenMode from '@librereader/plugin-zen-mode';

	import type { LibreReaderParser } from 'librereader';
	import { onMount, setContext } from 'svelte';
	import { toast } from 'svelte-sonner';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderHeader from './reader-header.svelte';
	import ReaderProgress from './reader-progress.svelte';
	import ReaderUpload from './reader-upload.svelte';

	// TODO: i18n
	const DEFAULT_WELCOME_MESSAGE = `
		Welcome to LibreReader! This tool is a customizable, open-source RSVP-based speed reader designed to enhance 
		reading accessibility and enjoyment. LibreReader supports various formats including PDFs, EPUBs, MOBIs, and 
		plain text, aiming to increase reading speed and comprehension. Key features include a minimalistic interface 
		for focused reading, dyslexic-friendly fonts, high-contrast themes for reduced eye strain, text-to-speech for 
		auditory learning, and advanced search for efficient information retrieval. Extendable through plugins, LibreReader 
		is available as a Chrome extension, web app, or NPM package. Start your journey towards faster and more productive 
		reading with LibreReader. 😸
	`;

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
		const defaultParser = new Parser(DEFAULT_WELCOME_MESSAGE);

		reader = new LibreReaderStore(defaultParser, {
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

		return () => {
			reader?.eventManager.on('nodes:loadAll', handleNodesLoad);
			reader?.eventManager.on('plugin:essentials:copyToClipboard', handleCopyToClipboard);
		};
	});

	function handleParserInstance(parser: LibreReaderParser) {
		reader?.rebootParser(parser);
	}
</script>

<div
	bind:this="{container}"
	class="flex flex-col h-full overflow-hidden"
>
	{#if reader}
		<div class="container h-full flex flex-col">
			<ReaderHeader>
				<ReaderUpload onParserInstance="{handleParserInstance}" />
			</ReaderHeader>
			<ReaderDisplay />
		</div>
		<ReaderProgress />
		<ReaderControls />
	{/if}
</div>
