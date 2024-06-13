import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	entries: [
		'src/index',
		{
			builder: 'mkdist',
			input: 'src/providers',
			outDir: './dist/providers',
		},
		{
			builder: 'mkdist',
			input: 'src/plugins',
			outDir: './dist/plugins',
		},
	],
	externals: ['@preact/signals-core', 'deepmerge', 'hotkeys-js'],
});
