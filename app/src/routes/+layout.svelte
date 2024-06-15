<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { Toaster } from '$lib/components/ui/sonner';

	import '@unocss/reset/tailwind.css';
	import 'virtual:uno.css';
	import '../app.css';

	const { children } = $props();

	onNavigate((navigation) => {
		if (!document.startViewTransition) {
			return;
		}

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

{@render children()}

<Toaster
	richColors
	closeButton
	position="bottom-left"
/>
