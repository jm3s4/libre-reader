import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	externals: ['librereader', 'lit', 'lit-html'],
	rollup: {
		esbuild: {
			tsconfigRaw: {
				compilerOptions: {
					experimentalDecorators: true,
				},
			},
		},
	},
});
