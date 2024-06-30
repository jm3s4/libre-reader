import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	externals: ['uhtml', 'dompurify', 'iconify-icon'],
});
