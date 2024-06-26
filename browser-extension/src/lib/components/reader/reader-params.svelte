<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Popover from '$lib/components/ui/popover';
	import * as RadioGroup from '$lib/components/ui/radio-group';
	import * as Select from '$lib/components/ui/select';
	import * as Sheet from '$lib/components/ui/sheet';
	import { Slider } from '$lib/components/ui/slider';
	import { Switch } from '$lib/components/ui/switch';
	import {
		isParameterCheckbox,
		isParameterColor,
		isParameterNumber,
		isParameterRadioGroup,
		isParameterSelect,
		isParameterSlider,
		isParameterSwitch,
		isParameterText,
		type LibreReader,
		type Parameter,
		type ParameterCheckbox,
		type ParameterColor,
		type ParameterNumber,
		type ParameterRadioGroup,
		type ParameterSelect,
		type ParameterSlider,
		type ParameterSwitch,
		type ParameterText,
	} from '@libre-reader/core';
	import type { Selected } from 'bits-ui';
	import DOMPurify from 'dompurify';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReader>('reader');

	let parameters: Parameter[] = reader.api.parameters?.parameters ?? [];

	const updateParameters = () => {
		parameters = reader.api.parameters?.parameters ?? [];
	};

	reader.eventManager.on('context:update', updateParameters);
	reader.eventManager.on('enhancer:parameters:add', updateParameters);
	reader.eventManager.on('enhancer:parameters:update', updateParameters);
	reader.eventManager.on('enhancer:parameters:move', updateParameters);
	reader.eventManager.on('enhancer:parameters:remove', updateParameters);
	reader.eventManager.on('enhancer:parameters:clear', updateParameters);
</script>

<Sheet.Root>
	<Sheet.Trigger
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
	</Sheet.Trigger>
	<Sheet.Content>
		<Sheet.Header>
			<Sheet.Title>Parameters</Sheet.Title>
			<Sheet.Description>Tweak the reader behaviour with these parameters</Sheet.Description>
		</Sheet.Header>

		<div class="grid gap-8 py-8">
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
	</Sheet.Content>
</Sheet.Root>

{#snippet label(parameter: Parameter)}
	<Label for="{parameter.id}">
		{parameter.label}

		{#if parameter.htmlLabelHint}
			<Popover.Root>
				<Popover.Trigger>
					<div class="i-carbon:help text-sm"></div>
				</Popover.Trigger>
				<Popover.Content class="w-64">
					{@html DOMPurify.sanitize(parameter.htmlLabelHint)}
				</Popover.Content>
			</Popover.Root>
		{/if}
	</Label>
{/snippet}

{#snippet inputText(parameter: ParameterText)}
	<div class="grid gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			class="col-span-3 h-8"
			type="text"
			placeholder="{parameter.placeholder}"
			value="{parameter.value}"
			on:input="{(event) => {
				reader.api.parameters?.updateParameter(parameter.id, {
					value: (event.target as HTMLInputElement).value,
				});
			}}"
		/>
	</div>
{/snippet}

{#snippet inputNumber(parameter: ParameterNumber)}
	<div class="grid gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			class="col-span-3 h-8"
			type="number"
			min="{parameter.min}"
			max="{parameter.max}"
			step="{parameter.step}"
			value="{parameter.value}"
			on:input="{(event) => {
				reader.api.parameters?.updateParameter(parameter.id, {
					value: (event.target as HTMLInputElement).value,
				});
			}}"
		/>
	</div>
{/snippet}

{#snippet slider(parameter: ParameterSlider)}
	<div class="grid gap-4">
		{@render label(parameter)}
		<div class="grid grid-cols-5 items-center gap-4">
			<Slider
				id="{parameter.id}"
				class="col-span-4"
				min="{parameter.min}"
				max="{parameter.max}"
				step="{parameter.step}"
				value="{parameter.value}"
				onValueChange="{(value) => {
					reader.api.parameters?.updateParameter(parameter.id, { value });
				}}"
			/>
			<span class="text-sm text-foreground-muted text-right">({parameter.value})</span>
		</div>
	</div>
{/snippet}

{#snippet select(parameter: ParameterSelect)}
	{@const selected = parameter.options.find((option) =>
		typeof option === 'string' ? option === parameter?.value : option?.value === parameter.value,
	) as Selected<string>}

	<div class="grid gap-4">
		{@render label(parameter)}
		<Select.Root
			{selected}
			onSelectedChange="{(selected) => {
				if (!selected) {
					return;
				}

				reader.api.parameters?.updateParameter(parameter.id, { value: selected.value });
			}}"
		>
			<Select.Trigger
				id="{parameter.id}"
				class="col-span-3 h-8"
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
	<div class="grid gap-4">
		{@render label(parameter)}
		<RadioGroup.Root
			id="{parameter.id}"
			class="col-span-3"
			value="{parameter.value}"
			onValueChange="{(value) => {
				reader.api.parameters?.updateParameter(parameter.id, { value });
			}}"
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
	<div class="grid gap-4">
		{@render label(parameter)}
		<Checkbox
			id="{parameter.id}"
			class="col-span-3"
			checked="{parameter.value}"
			onCheckedChange="{(isChecked) => {
				reader.api.parameters?.updateParameter(parameter.id, { value: isChecked });
			}}"
		/>
	</div>
{/snippet}

{#snippet theSwitch(parameter: ParameterSwitch)}
	<div class="grid gap-4">
		{@render label(parameter)}
		<Switch
			id="{parameter.id}"
			class="col-span-3"
			checked="{parameter.value}"
			onCheckedChange="{(isChecked) => {
				reader.api.parameters?.updateParameter(parameter.id, { value: isChecked });
			}}"
		/>
	</div>
{/snippet}

{#snippet color(parameter: ParameterColor)}
	<div class="grid gap-4">
		{@render label(parameter)}
		<Input
			id="{parameter.id}"
			type="color"
			class="col-span-3 h-8"
			value="{parameter.value}"
			on:input="{({ target }) => {
				reader.api.parameters?.updateParameter(parameter.id, { value: (target as HTMLInputElement).value });
			}}"
		/>
	</div>
{/snippet}
