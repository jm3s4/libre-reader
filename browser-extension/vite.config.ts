import { sveltekit } from '@sveltejs/kit/vite';
import unocss from 'unocss/vite';
import { defineConfig } from 'vite';
import { alias } from '../vite-alias.ts';

export default defineConfig({
	resolve: {
		alias,
	},
	plugins: [unocss(), sveltekit()],
});
