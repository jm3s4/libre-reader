<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Popover from '$lib/components/ui/popover';
	import type { LibreReaderStore } from '$lib/stores/reader.svelte';
	import { getContext } from 'svelte';

	const reader = getContext<LibreReaderStore>('reader');
</script>

<section class="flex justify-between items-center h-[60px] pt-5">
	<div class="flex items-center gap-4">
		{@render preferences()}
	</div>
</section>

{#snippet preferences()}
	<Popover.Root>
		<Popover.Trigger
			asChild
			let:builder
		>
			<Button
				builders="{[builder]}"
				variant="outline"
			>
				<div class="i-carbon:settings-adjust"></div>
				Preferences
			</Button>
		</Popover.Trigger>
		<Popover.Content
			align="end"
			alignOffset="{-16}"
			sideOffset="{12}"
		>
			<div class="grid gap-3">
				<div class="grid grid-cols-3 items-center gap-4">
					<Label>WPM</Label>
					<Input
						bind:value="{reader.options.wordsPerMinute}"
						type="number"
						step="{25}"
						min="{25}"
						max="{2000}"
						class="col-span-2 h-8"
					/>
				</div>

				<div class="grid grid-cols-3 items-center gap-4">
					<Label>WPC</Label>
					<Input
						bind:value="{reader.options.wordsPerCycle}"
						type="number"
						step="{1}"
						min="{1}"
						max="{5}"
						class="col-span-2 h-8"
					/>
				</div>
			</div>
		</Popover.Content>
	</Popover.Root>
{/snippet}
