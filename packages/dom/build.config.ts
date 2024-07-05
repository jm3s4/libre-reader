import { defineBuildConfig } from 'unbuild';
import preset from '../../build.preset';

export default defineBuildConfig({
	preset,
	externals: ['@microsoft/fast-components', 'uhtml', 'dompurify', 'iconify-icon'],
});
