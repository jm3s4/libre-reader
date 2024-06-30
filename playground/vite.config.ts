import { defineConfig } from 'vite';
import { alias } from '../vite-alias.js';

export default defineConfig({
	resolve: {
		alias,
	},
});
