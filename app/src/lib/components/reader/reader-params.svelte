<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Popover from '$lib/components/ui/popover';
	import * as RadioGroup from '$lib/components/ui/radio-group';
	import * as Select from '$lib/components/ui/select';
	import { Slider } from '$lib/components/ui/slider';
	import { Switch } from '$lib/components/ui/switch';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import DOMPurify from 'isomorphic-dompurify';
	import {
		type Parameter,
		type ParameterCheckbox,
		type ParameterColor,
		type ParameterNumber,
		type ParameterRadioGroup,
		type ParameterSelect,
		type ParameterSlider,
		type ParameterSwitch,
		type ParameterText,
		isParameterCheckbox,
		isParameterColor,
		isParameterNumber,
		isParameterRadioGroup,
		isParameterSelect,
		isParameterSlider,
		isParameterSwitch,
		isParameterText,
	} from 'libre-reader';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReaderStore>('reader');

	let parameters = $state(reader.providers.parameters?.parameters);

	$effect(() => {
		parameters = reader.providers.parameters?.parameters;
	});
</script>

<Popover.Root>
	<Popover.Trigger
		asChild
		let:builder
	>
		<Button
			builders="{[builder]}"
			variant="secondary"
			size="sm"
		>
			<div class="i-carbon:settings-adjust"></div>
			<span class="hidden sm:inline">Parameters</span>
		</Button>
	</Popover.Trigger>
	<Popover.Content
		class="sm:min-w-[300px] md:min-w-[400px]"
		align="end"
		alignOffset="{12}"
		sideOffset="{12}"
	>
		<div class="grid gap-4">
			{#each parameters ?? [] as parameter (parameter.id)}
				{@const shouldRender = !parameter.if || parameter.if(reader)}

				{#if shouldRender}
					{#if isParameterText(parameter)}
						{@render inputText(parameter)}
					{:else if isParameterNumber(parameter)}
						{@render inputNumber(parameter)}
					{:else if isParameterSelect(parameter)}
						{@render select(parameter)}
					{:else if isParameterRadioGroup(parameter)}
						{@render radioGroup(parameter)}
					{:else if isParameterSlider(parameter)}
						{@render slider(parameter)}
					{:else if isParameterCheckbox(parameter)}
						{@render checkbox(parameter)}
					{:else if isParameterSwitch(parameter)}
						{@render theSwitch(parameter)}
					{:else if isParameterColor(parameter)}
						{@render color(parameter)}
					{/if}
				{/if}
			{/each}
		</div>
	</Popover.Content>
</Popover.Root>

{#snippet label(parameter: Parameter)}
	<Label
		for="{parameter.id}"
		class="col-span-2 text-xs"
	>
		{parameter.label}

		{#if parameter.labelInfoHTML}
			<Popover.Root>
				<Popover.Trigger>
					<div class="i-carbon:help text-sm"></div>
				</Popover.Trigger>
				<Popover.Content class="w-64">
					{@html DOMPurify.sanitize(parameter.labelInfoHTML)}
				</Popover.Content>
			</Popover.Root>
		{/if}
	</Label>
{/snippet}

{#snippet inputText(parameter: ParameterText)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			class="col-span-3 h-8"
			type="text"
			placeholder="{parameter.placeholder}"
			bind:value="{parameter.value}"
		/>
	</div>
{/snippet}

{#snippet inputNumber(parameter: ParameterNumber)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			class="col-span-3 h-8"
			type="number"
			min="{parameter.min}"
			max="{parameter.max}"
			step="{parameter.step}"
			bind:value="{parameter.value}"
		/>
	</div>
{/snippet}

{#snippet slider(parameter: ParameterSlider)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Slider
			id="{parameter.id}"
			class="col-span-3"
			min="{parameter.min}"
			max="{parameter.max}"
			step="{parameter.step}"
			bind:value="{parameter.value}"
		/>
	</div>
{/snippet}

{#snippet select(parameter: ParameterSelect)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Select.Root>
			<Select.Trigger
				id="{parameter.id}"
				class="col-span-3 h-8"
				bind:value="{parameter.value}"
			>
				<Select.Value placeholder="{parameter.placeholder}" />
			</Select.Trigger>
			<Select.Content>
				{#each parameter.options as option}
					{@const value = typeof option === 'string' ? option : option.value}
					{@const label = typeof option === 'string' ? option : option.label}
					<Select.Item {value}>
						{label}
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>
{/snippet}

{#snippet radioGroup(parameter: ParameterRadioGroup)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<RadioGroup.Root
			id="{parameter.id}"
			class="col-span-3"
			bind:value="{parameter.value}"
		>
			{#each parameter.options as option}
				{@const value = typeof option === 'string' ? option : option.value}
				{@const label = typeof option === 'string' ? option : option.label}

				<div class="flex items-center gap-2">
					<RadioGroup.Item
						id="{value}"
						class="shrink-0"
						{value}
					/>
					<Label for="{value}">{label}</Label>
				</div>
			{/each}
		</RadioGroup.Root>
	</div>
{/snippet}

{#snippet checkbox(parameter: ParameterCheckbox)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Checkbox
			id="{parameter.id}"
			class="col-span-3"
			bind:checked="{parameter.value}"
		/>
	</div>
{/snippet}

{#snippet theSwitch(parameter: ParameterSwitch)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Switch
			class="col-span-3"
			bind:checked="{parameter.value}"
		/>
	</div>
{/snippet}

{#snippet color(parameter: ParameterColor)}
	<div class="grid grid-cols-5 items-center gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			class="col-span-3 h-8"
			type="color"
			bind:value="{parameter.value}"
		/>
	</div>
{/snippet}
