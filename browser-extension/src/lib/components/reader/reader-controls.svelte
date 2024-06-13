<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Toggle } from '$lib/components/ui/toggle';
	import Icon from '@iconify/svelte';
	import type { InterfaceControl, InterfaceControlButton, InterfaceControlToggle, LibreReader } from 'librereader';
	import { getContext, onDestroy } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	let { controlsLeft, controlsCenter, controlsRight } = reader.providers.interfaceControls ?? {};

	function updateControls() {
		// We need to reassign the controls after any LibreReader state change
		// in order to force svelte to trigger changes, so the `if` callback of
		// the controls is re-evaluated (e,g. `Play` -> `Pause`).
		({ controlsLeft, controlsCenter, controlsRight } = reader.providers.interfaceControls ?? {});
	}

	reader.eventManager.on('change', updateControls);

	onDestroy(() => {
		reader.eventManager.off('change', updateControls);
	});
</script>

<div class="h-[70px] px-3 bg-black">
	<div class="h-full flex items-center justify-between gap-4">
		{@render controlsGroup(controlsLeft)}
		{@render controlsGroup(controlsCenter)}
		{@render controlsGroup(controlsRight)}
	</div>
</div>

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

{#snippet button(control : InterfaceControlButton)}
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

{#snippet toggle(control : InterfaceControlToggle)}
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
