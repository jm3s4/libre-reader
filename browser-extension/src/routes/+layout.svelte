<script lang="ts">
	import { Toaster } from '$lib/components/ui/sonner';

	import '@unocss/reset/tailwind.css';
	import 'virtual:uno.css';
	import '../app.css';

	const { children } = $props();
</script>

{@render children()}

<Toaster
	richColors
	closeButton
	position="bottom-left"
/>
