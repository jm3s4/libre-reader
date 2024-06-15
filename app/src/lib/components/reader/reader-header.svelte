<script lang="ts">
	import Link from '../link/link.svelte';
	import Logo from '../logo/logo.svelte';
	import ReaderParams from './reader-params.svelte';
	import ReaderSearch from './reader-search.svelte';
</script>

<header class="flex justify-between items-center h-[60px] pt-5">
	<div class="flex items-center gap-4">
		<Logo />
	</div>
	<div class="flex items-center gap-4">
		<ReaderSearch />
		<ReaderParams />
		<Link
			href="/settings"
			variant="secondary"
			size="sm"
		>
			<div class="i-carbon:settings"></div>
			Settings
		</Link>
	</div>
</header>
