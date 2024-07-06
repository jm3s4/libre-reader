<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.ts';
	import { Toggle } from '$lib/components/ui/toggle/index.ts';
	import Icon from '@iconify/svelte';
	import type { Control, ControlButton, ControlToggle, LibreReader } from '@libre-reader/core';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	const controls: { left: Control[]; center: Control[]; right: Control[] } = {
		left: reader.api.controls?.controlsLeft ?? [],
		center: reader.api.controls?.controlsCenter ?? [],
		right: reader.api.controls?.controlsRight ?? [],
	};

	const updateControls = () => {
		controls.left = reader.api.controls?.controlsLeft ?? [];
		controls.center = reader.api.controls?.controlsCenter ?? [];
		controls.right = reader.api.controls?.controlsRight ?? [];
	};

	reader.eventManager.on('context:update', updateControls);
	reader.eventManager.on('provider:controls:add', updateControls);
	reader.eventManager.on('provider:controls:update', updateControls);
	reader.eventManager.on('provider:controls:move', updateControls);
	reader.eventManager.on('provider:controls:remove', updateControls);
	reader.eventManager.on('provider:controls:clear', updateControls);
</script>

{#if controls.left?.length || controls.center?.length || controls.right?.length}
	<div class="h-[70px] flex-shrink-0 px-3 bg-white/80 dark:bg-black/80 backdrop-blur-3xl">
		<div class="h-full flex items-center justify-between gap-4">
			<div class="flex-1 flex items-center justify-start gap-1">
				{@render controlsGroup(controls.left)}
			</div>
			<div class="flex-1 flex items-center justify-center gap-1">
				{@render controlsGroup(controls.center)}
			</div>
			<div class="flex-1 flex items-center justify-end gap-1">
				{@render controlsGroup(controls.right)}
			</div>
		</div>
	</div>
{/if}

{#snippet controlsGroup(controls: Control[] | undefined)}
	{#each controls ?? [] as control (control.id)}
		{@const shouldRender = control.if ? control.if(reader) : true}

		{#if shouldRender}
			{#if control.type === 'button'}
				{@render button(control)}
			{:else if control.type === 'toggle'}
				{@render toggle(control)}
			{/if}
		{/if}
	{/each}
{/snippet}

{#snippet button(control: ControlButton)}
	<Button
		id="{control.id}"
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

{#snippet toggle(control: ControlToggle)}
	<Toggle
		id="{control.id}"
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
