<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.ts';
	import { Toggle } from '$lib/components/ui/toggle/index.ts';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import Icon from '@iconify/svelte';
	import type { Control, ControlButton, ControlToggle } from 'libre-reader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReaderStore>('reader');

	let controlsLeft = $state(reader.providers.controls?.controlsLeft);
	let controlsCenter = $state(reader.providers.controls?.controlsCenter);
	let controlsRight = $state(reader.providers.controls?.controlsRight);

	$effect(() => {
		controlsLeft = reader.providers.controls?.controlsLeft;
		controlsCenter = reader.providers.controls?.controlsCenter;
		controlsRight = reader.providers.controls?.controlsRight;
	});
</script>

{#if controlsLeft?.length || controlsCenter?.length || controlsRight?.length}
	<div class="h-[80px] px-3 bg-secondary">
		<div class="h-full flex items-center justify-between gap-4">
			<div class="flex-1 flex items-center justify-start gap-1">
				{@render controlsGroup(controlsLeft)}
			</div>
			<div class="flex-1 flex items-center justify-center gap-1">
				{@render controlsGroup(controlsCenter)}
			</div>
			<div class="flex-1 flex items-center justify-end gap-1">
				{@render controlsGroup(controlsRight)}
			</div>
		</div>
	</div>
{/if}

{#snippet controlsGroup(controls: Control[] | undefined)}
	{#each controls ?? [] as control (control.id)}
		{@const shouldRender = !control.if || control.if(reader)}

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
