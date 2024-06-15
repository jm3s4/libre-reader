<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.ts';
	import { Toggle } from '$lib/components/ui/toggle/index.ts';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import Icon from '@iconify/svelte';
	import type { InterfaceControl, InterfaceControlButton, InterfaceControlToggle } from 'librereader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReaderStore>('reader');

	let controlsLeft = $state(reader.providers.interfaceControls?.controlsLeft);
	let controlsCenter = $state(reader.providers.interfaceControls?.controlsCenter);
	let controlsRight = $state(reader.providers.interfaceControls?.controlsRight);

	$effect(() => {
		controlsLeft = reader.providers.interfaceControls?.controlsLeft;
		controlsCenter = reader.providers.interfaceControls?.controlsCenter;
		controlsRight = reader.providers.interfaceControls?.controlsRight;
	});
</script>

{#if controlsLeft?.length || controlsCenter?.length || controlsRight?.length}
	<div class="h-[80px] px-3 bg-secondary">
		<div class="h-full flex items-center justify-between gap-4">
			{@render controlsGroup(controlsLeft)}
			{@render controlsGroup(controlsCenter)}
			{@render controlsGroup(controlsRight)}
		</div>
	</div>
{/if}

{#snippet controlsGroup(interfaceControls: InterfaceControl[] | undefined)}
	<div class="flex items-center gap-1">
		{#each interfaceControls ?? [] as control (control.id)}
			{@const shouldRender = !control.if || control.if(reader)}

			{#if shouldRender}
				{#if control.type === 'button'}
					{@render button(control)}
				{:else if control.type === 'toggle'}
					{@render toggle(control)}
				{/if}
			{/if}
		{/each}
	</div>
{/snippet}

{#snippet button(control: InterfaceControlButton)}
	<Button
		variant="{control.variant}"
		title="{control.tooltip}"
		on:click="{(event) => control.onClick(event, reader)}"
	>
		{#if control.icon}
			<Icon
				icon="{control.icon}"
				class="size-5 shrink-0"
			/>
		{/if}

		{control.text ?? ''}
	</Button>
{/snippet}

{#snippet toggle(control: InterfaceControlToggle)}
	<Toggle
		variant="{control.variant}"
		title="{control.tooltip}"
		on:click="{(event) => control.onClick(event, reader)}"
	>
		{#if control.icon}
			<Icon
				icon="{control.icon}"
				class="size-5 shrink-0"
			/>
		{/if}

		{control.text ?? ''}
	</Toggle>
{/snippet}
