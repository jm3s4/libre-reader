<script lang="ts">
	import { version } from '$app/environment';
	import { page } from '$app/stores';
	import { Button } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';

	const { children } = $props();

	const appSettings = [
		{
			title: 'Interface',
			icon: 'i-solar:pallete-2-bold-duotone',
			href: '/settings/interface',
		},
		{
			title: 'Shortcuts',
			icon: 'i-solar:keyboard-bold-duotone',
			href: '/settings/shortcuts',
		},
		{
			title: 'Plugins',
			icon: 'i-solar:three-squares-bold-duotone',
			href: '/settings/plugins',
		},
	] as const;

	const appStats = [
		{ key: 'Version', value: `${version} (${import.meta.env.MODE})` },
		{ key: 'Hostname', value: $page.url.hostname },
	] as const;
</script>

{#snippet settings()}
	<section>
		<h3 class="uppercase text-xs font-semibold mb-2">Settings</h3>
		<nav class="grid gap-1">
			{#each appSettings as { href, icon, title }}
				<Button
					{href}
					variant="ghost"
					class="{cn(
						'justify-start gap-3 px-2',
						$page.url.pathname === href
							? 'bg-muted hover:bg-muted text-primary hover:text-primary'
							: 'hover:bg-transparent hover:underline',
					)}"
				>
					<div class="{cn(icon, 'size-6')}"></div>
					{title}
				</Button>
			{/each}
		</nav>
	</section>
{/snippet}

{#snippet stats()}
	<section>
		<h3 class="uppercase text-xs font-semibold mb-2">Stats for nerds</h3>
		<ul class="bg-accent p-4 rounded-lg space-y-3">
			{#each appStats as { key, value }}
				<li class="text-sm font-mono">
					<h4 class="font-semibold">{key}</h4>
					<p>{value}</p>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<div class="container mt-6">
	<div class="flex flex-col gap-y-8 lg:(flex-row gap-y-0 gap-x-12)">
		<aside class="lg:w-1/5 grid gap-12">
			{@render settings()}
			{@render stats()}
		</aside>
		<div class="flex-1 lg:max-w-4xl">
			{@render children()}
		</div>
	</div>
</div>
