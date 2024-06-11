import { definePreset } from 'unbuild';

export default definePreset({
	entries: ['src/index'],
	clean: true,
	declaration: true,
	rollup: {
		inlineDependencies: true,
		esbuild: {
			minify: true,
		},
	},
});
