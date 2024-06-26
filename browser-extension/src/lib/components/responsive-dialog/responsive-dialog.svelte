<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog';
	import * as Drawer from '$lib/components/ui/drawer';
	import type { Snippet } from 'svelte';
	import MediaQuery from 'svelte-media-queries';

	type Props = {
		open: boolean;
		query?: string;
		closeOnEscape?: boolean;
		closeOnOutsideClick?: boolean;
		title?: Snippet;
		description?: Snippet;
		footer?: Snippet;
		children: Snippet;
	};

	let {
		open = $bindable(false),
		query = '(min-width: 640px)',
		closeOnEscape = true,
		closeOnOutsideClick = true,
		title,
		description,
		footer,
		children,
		...modalProps
	}: Props = $props();
</script>

<MediaQuery
	{query}
	let:matches
>
	{#if matches}
		{@render modal()}
	{:else}
		{@render drawer()}
	{/if}
</MediaQuery>

{#snippet modal()}
	<Dialog.Root
		bind:open
		{closeOnEscape}
		{closeOnOutsideClick}
	>
		<Dialog.Content>
			{#if title || description}
				<Dialog.Header>
					{#if title}
						<Drawer.Title>{@render title()}</Drawer.Title>
					{/if}
					{#if description}
						<Drawer.Description>{@render description()}</Drawer.Description>
					{/if}
				</Dialog.Header>
			{/if}

			{@render children()}

			{#if footer}
				<Dialog.Footer>
					{@render footer()}
				</Dialog.Footer>
			{/if}
		</Dialog.Content>
	</Dialog.Root>
{/snippet}

{#snippet drawer()}
	<Drawer.Root
		bind:open
		{closeOnEscape}
		{closeOnOutsideClick}
	>
		<Drawer.Content>
			{#if title || description}
				<Drawer.Header>
					{#if title}
						<Drawer.Title>{@render title()}</Drawer.Title>
					{/if}
					{#if description}
						<Drawer.Description>{@render description()}</Drawer.Description>
					{/if}
				</Drawer.Header>
			{/if}

			{@render children()}

			{#if footer}
				<Drawer.Footer>
					{@render footer()}
				</Drawer.Footer>
			{/if}
		</Drawer.Content>
	</Drawer.Root>
{/snippet}
