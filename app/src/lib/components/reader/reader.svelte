<script lang="ts">
	import { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { Parser } from '@libre-reader/parser-txt';
	import { onMount, setContext } from 'svelte';
	import { toast } from 'svelte-sonner';

	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderHeader from './reader-header.svelte';
	import ReaderProgress from './reader-progress.svelte';
	import ReaderUpload from './reader-upload.svelte';

	import pluginEssentials from '@libre-reader/plugin-essentials';
	import pluginMicropauses from '@libre-reader/plugin-micropauses';
	import pluginOrp from '@libre-reader/plugin-orp';
	import pluginVimMode from '@libre-reader/plugin-vim-mode';
	import pluginZenMode from '@libre-reader/plugin-zen-mode';

	// TODO: i18n
	// const DEFAULT_WELCOME_MESSAGE = `
	// 	Welcome to LibreReader! This tool is a highly customizable, open-source, and 100% free RSVP-based
	// 	speed reader designed to enhance reading accessibility and enjoyment. LibreReader supports various formats,
	// 	including PDFs, EPUBs, MOBIs, and plain text, aiming to increase reading speed and comprehension. Key features
	// 	include a built-in local library that allows you to store reading materials locally with the option to synchronize
	// 	them with cloud storage providers through plugins. It offers a minimalistic interface for focused reading, dyslexic-friendly
	// 	fonts, plenty of themes, a plugin ecosystem, and advanced search for efficient information retrieval. Committed to your privacy,
	// 	LibreReader does not track users nor store any data, ensuring everything is kept secure on your device. Available as a Chrome
	// 	extension or as a web app. Happy reading! 😸
	// `;
	// const DEFAULT_WELCOME_MESSAGE = `
	// 	The "quick brown fox" jumps over the lazy dog! ¿Can you believe it? This sentence contains a few examples: a long word (containing), a comma, a period, quotation marks, an exclamation mark, and an interrogative mark. Furthermore, we have some uncommon punctuation – such as a semicolon; a colon: an ellipsis… and em-dashes–like–this. Don't forget about math symbols like #5 + 2×(6/3) = 9, as well as brackets [like these] and {braces}. Hopefully, this (challenging) paragraph covers all the cases you need to test the "micropauses" plugin.
	// `;
	const DEFAULT_WELCOME_MESSAGE = 'Hello, this is indig- nidades, haciendo una prueba';

	let reader = $state<LibreReaderStore>();
	let container = $state<HTMLElement>();
	let isLoadingNodes = $state(true);

	onMount(() => {
		const defaultParser = new Parser(DEFAULT_WELCOME_MESSAGE);

		reader = new LibreReaderStore(defaultParser, {
			plugins: [
				pluginEssentials(),
				pluginOrp(),
				pluginMicropauses(),
				pluginZenMode({
					mountElement: container ?? document.body,
				}),
				pluginVimMode(),
			],
		});

		setContext('reader', reader);

		reader?.eventManager.on('nodes:loadAll', () => {
			isLoadingNodes = false;
		});

		reader?.eventManager.on('plugin:essentials:copyToClipboard', () => {
			toast.info(`Text "${reader?.currentValue.trim()}" copied to clipboard!`);
		});

		return () => {
			reader?.dispose();
		};
	});
</script>

<div
	bind:this="{container}"
	class="flex flex-col h-full overflow-hidden"
>
	{#if reader}
		<div class="container h-full flex flex-col">
			<ReaderHeader>
				<ReaderUpload onParserInstance="{(parser) => reader?.rebootParser(parser)}" />
			</ReaderHeader>
			<ReaderDisplay />
		</div>
		<ReaderProgress />
		<ReaderControls />
	{/if}
</div>
