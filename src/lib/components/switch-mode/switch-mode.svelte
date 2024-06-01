<script lang="ts">
	import { Button, type ButtonProps } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { cn } from '$lib/utils';
	import { mode, setMode, userPrefersMode } from 'mode-watcher';

	type Props = {
		variant?: ButtonProps['variant'];
		size?: ButtonProps['size'];
		class?: string;
	};

	const { variant = 'default', size = 'default', class: className }: Props = $props();

	const modes: { key: 'light' | 'dark' | 'system'; text: string; icon: string }[] = [
		{ key: 'light', text: 'Light', icon: 'i-carbon:sun' },
		{ key: 'dark', text: 'Dark', icon: 'i-carbon:moon' },
		{ key: 'system', text: 'System', icon: 'i-carbon:screen' },
	];
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger
		asChild
		let:builder
	>
		<Button
			{variant}
			{size}
			class="{cn(className)}"
			builders="{[builder]}"
		>
			{#if $mode === 'dark'}
				<div class="i-carbon:moon size-6"></div>
			{:else}
				<div class="i-carbon:sun size-6"></div>
			{/if}

			{#if builder['data-state'] === 'open'}
				<div class="i-ph:caret-up"></div>
			{:else}
				<div class="i-ph:caret-down"></div>
			{/if}

			<span class="sr-only">Toggle theme</span>
		</Button>
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="end">
		{#each modes as { key, text, icon }}
			<DropdownMenu.Item
				class="{cn({ 'bg-accent': $userPrefersMode === key })}"
				onclick="{() => setMode(key)}"
			>
				<div class="{cn(icon, 'size-4 mr-2')}"></div>
				<span>{text}</span>
			</DropdownMenu.Item>
		{/each}
	</DropdownMenu.Content>
</DropdownMenu.Root>
