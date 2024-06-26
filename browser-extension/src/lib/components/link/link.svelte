<script lang="ts">
	import { buttonVariants, type ButtonProps } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Props = HTMLAnchorAttributes &
		ButtonProps & {
			href: string;
			openInNewTab?: boolean;
			class?: string;
			children: Snippet<[{ isExternal: boolean }]>;
		};

	const {
		href,
		openInNewTab = false,
		variant = 'link',
		size,
		class: className,
		children,
		...other
	}: Props = $props();

	const isDisabled = $derived(!href);
	const isExternal = $derived(href?.includes('://'));
	const target = $derived(openInNewTab ? '_blank' : undefined);
	const rel = $derived(isExternal ? 'noopener noreferrer' : '');
	const tabindex = $derived(isDisabled ? -1 : undefined);
	const ariaLabel = $derived(openInNewTab ? `Navigate to ${href} (opens in new tab)` : `Navigate to ${href}`);
</script>

<a
	class="{cn(
		{
			[buttonVariants({ variant, size })]: variant,
			'p-0 h-auto': variant === 'link',
		},
		className,
	)}"
	{href}
	{target}
	{rel}
	{tabindex}
	aria-label="{ariaLabel}"
	aria-disabled="{isDisabled}"
	{...other}
>
	{@render children({ isExternal })}
</a>
