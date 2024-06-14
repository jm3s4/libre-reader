<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Toggle } from '$lib/components/ui/toggle';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import Icon from '@iconify/svelte';
	import type { InterfaceAction, InterfaceActionButton, InterfaceActionToggle } from 'librereader';
	import { getContext } from 'svelte';

	type Props = {
		actions: InterfaceAction[];
	};

	const { actions }: Props = $props();

	const reader = getContext<LibreReaderStore>('reader');
</script>

{#each actions as action}
	{@const shouldRender = !action.if || action.if(reader)}

	{#if shouldRender}
		{#if action.type === 'button'}
			{@render button(action)}
		{:else if action.type === 'toggle'}
			{@render toggle(action)}
		{/if}
	{/if}
{/each}

{#snippet button(action: InterfaceActionButton)}
	<Button
		class="shrink-0"
		variant="{action.variant}"
		title="{action.tooltip}"
		size="sm"
		on:click="{(event) => action.onClick(event, reader)}"
	>
		{#if action.icon}
			<Icon
				icon="{action.icon}"
				class="size-5 shrink-0"
			/>
		{/if}

		{#if 'text' in action}
			{action.text ?? ''}
		{/if}
	</Button>
{/snippet}

{#snippet toggle(action: InterfaceActionToggle)}
	<Toggle
		class="shrink-0"
		variant="{action.variant}"
		title="{action.tooltip}"
		size="sm"
		on:click="{(event) => action.onClick(event, reader)}"
	>
		{#if action.icon}
			<Icon
				icon="{action.icon}"
				class="size-5 shrink-0"
			/>
		{/if}

		{#if 'text' in action}
			{action.text ?? ''}
		{/if}
	</Toggle>
{/snippet}
