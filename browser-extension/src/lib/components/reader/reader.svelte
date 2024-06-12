<script lang="ts">
	import pluginZenMode from '@librereader/plugin-zen-mode';
	import {
		createReader,
		provideInterfaceControls,
		provideShortcuts,
		type LibreReader,
		type LibreReaderParser,
	} from 'librereader';
	import { onMount, setContext } from 'svelte';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';

	type Props = {
		parser: LibreReaderParser;
	};

	const { parser }: Props = $props();

	let container = $state<HTMLElement>();

	let isInitialized = $state(false);
	let isLoadingNodes = $state(true);

	let reader = $state<LibreReader>();

	onMount(() => {
		reader = createReader({
			parser,
			options: {},
			providers: [provideShortcuts(), provideInterfaceControls()],
			plugins: [],
		});

		setContext('reader', reader);

		isInitialized = true;

		reader.addEventListener('allnodesload', () => {
			isLoadingNodes = false;
		});
	});

	$effect(() => {
		if (isInitialized && container) {
			reader?.registerPlugin(pluginZenMode({ mountElement: container }));
		}
	});
</script>

{#if isInitialized}
	<div
		bind:this="{container}"
		class="flex flex-col h-full overflow-hidden"
	>
		Nodes loading: {isLoadingNodes}

		<ReaderDisplay class="container my-12" />
		<ReaderControls />
	</div>
{/if}
