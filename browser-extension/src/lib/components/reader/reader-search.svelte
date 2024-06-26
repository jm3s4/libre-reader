<script lang="ts">
	import { Kbd } from '$lib/components/kbd';
	import { Button } from '$lib/components/ui/button';
	import * as Command from '$lib/components/ui/command';

	let search = $state('');
	let isOpen = $state(false);
</script>

<Button
	variant="secondary"
	size="sm"
	class="w-auto justify-between text-sm gap-3 sm:min-w-[230px]"
	on:click="{() => (isOpen = true)}"
>
	<div class="inline-flex items-center gap-2">
		<div class="i-carbon:search"></div>
		<span class="hidden sm:inline">Search...</span>
	</div>

	<Kbd shortcut="Ctrl+k" />
</Button>

<Command.Dialog
	bind:open="{isOpen}"
	class="max-w-2lg"
>
	<Command.Input
		bind:value="{search}"
		placeholder="Type a command or search..."
	/>
	<Command.List>
		<Command.Empty>No results found.</Command.Empty>
		<Command.Group heading="Suggestions">
			<Command.Item>Calendar</Command.Item>
			<Command.Item>Search Emoji</Command.Item>
			<Command.Item>Calculator</Command.Item>
		</Command.Group>
		<Command.Separator />
		<Command.Group heading="Settings">
			<Command.Item>Profile</Command.Item>
			<Command.Item>Billing</Command.Item>
			<Command.Item>Settings</Command.Item>
		</Command.Group>
	</Command.List>
</Command.Dialog>
