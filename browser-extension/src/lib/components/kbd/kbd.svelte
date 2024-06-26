<script lang="ts">
	type Props = {
		shortcut: string;
	};

	const { shortcut }: Props = $props();
</script>

<kbd
	class="pointer-events-none select-none hidden sm:inline-flex h-5 items-center rounded border-b-2 border-primary/20 bg-muted/80 px-1.5 font-mono text-[10px] font-medium"
>
	{shortcut}
</kbd>
