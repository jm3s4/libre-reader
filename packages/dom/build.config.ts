import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	externals: ['@shoelace-style/shoelace', 'uhtml', 'micro-memoize', 'dompurify', 'iconify-icon'],
});
