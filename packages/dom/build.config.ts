import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	externals: ['@shoelace-style/shoelace', 'uhtml', 'dompurify', 'iconify-icon'],
});
