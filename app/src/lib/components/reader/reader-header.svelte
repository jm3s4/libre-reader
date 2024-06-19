<script lang="ts">
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { getContext, type Snippet } from 'svelte';
	import Link from '../link/link.svelte';
	import Logo from '../logo/logo.svelte';
	import ReaderParams from './reader-params.svelte';
	import ReaderSearch from './reader-search.svelte';

	type Props = {
		children?: Snippet;
	};

	const { children }: Props = $props();

	const reader = getContext<LibreReaderStore>('reader');
</script>

<header class="flex justify-between items-center gap-4 h-[60px] pt-5">
	<div class="flex items-center gap-2">
		<Logo />
	</div>
	<div class="flex items-center gap-2">
		{@render children?.()}
		{#if reader}
			<ReaderSearch />
			<ReaderParams />
		{/if}
		<Link
			href="/settings"
			variant="secondary"
			size="sm"
		>
			<div class="i-carbon:settings"></div>
			<span class="hidden sm:inline">Settings</span>
		</Link>
	</div>
</header>
