<script lang="ts">
	import type { LibreReader } from '@libre-reader/core';
	import { getContext, type Snippet } from 'svelte';
	import Link from '../link/link.svelte';
	import Logo from '../logo/logo.svelte';
	import ReaderParams from './reader-params.svelte';
	import ReaderSearch from './reader-search.svelte';

	type Props = {
		children?: Snippet;
	};

	const { children }: Props = $props();

	const reader = getContext<LibreReader>('reader');
</script>

<header class="h-[70px] bg-white/80 dark:bg-black/80 backdrop-blur-3xl">
	<div class="h-full container flex justify-between items-center gap-4">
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
	</div>
</header>
