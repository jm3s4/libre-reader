<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Label } from '$lib/components/ui/label';
	import * as Popover from '$lib/components/ui/popover';
	import * as RadioGroup from '$lib/components/ui/radio-group';
	import { Slider } from '$lib/components/ui/slider';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReaderStore>('reader');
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
			Parameters
		</Button>
	</Popover.Trigger>
	<Popover.Content
		align="end"
		alignOffset="{12}"
		sideOffset="{12}"
	>
		<div class="grid gap-3">
			<div class="grid grid-cols-3 items-center gap-4">
				<Label>
					WPM <span class="text-xs">({reader.options.wordsPerMinute})</span>
				</Label>
				<Slider
					class="col-span-2"
					value="{[reader.options.wordsPerMinute]}"
					min="{25}"
					max="{2000}"
					step="{25}"
				/>
			</div>

			<div class="grid grid-cols-3 items-center gap-4">
				<Label>
					WPC <span class="text-xs">({reader.options.wordsPerCycle})</span>
				</Label>
				<Slider
					class="col-span-2"
					value="{[reader.options.wordsPerMinute]}"
					min="{1}"
					max="{5}"
					step="{1}"
				/>
			</div>

			<div class="grid grid-cols-3 items-center gap-4">
				<Label>ORP</Label>
				<RadioGroup.Root class="col-span-2">
					<div class="flex items-center space-x-2">
						<RadioGroup.Item
							value="none"
							id="none"
						/>
						<Label for="none">None</Label>
					</div>
					<div class="flex items-center space-x-2">
						<RadioGroup.Item
							value="single"
							id="single"
						/>
						<Label for="single">Single</Label>
					</div>
					<div class="flex items-center space-x-2">
						<RadioGroup.Item
							value="all"
							id="all"
						/>
						<Label for="all">All words</Label>
					</div>
				</RadioGroup.Root>
			</div>
		</div>
	</Popover.Content>
</Popover.Root>
