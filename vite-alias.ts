// TODO: Workaround for https://github.com/unjs/unbuild/issues/121 and https://github.com/unjs/jiti/issues/150

import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const BLACKLISTED_PACKAGES: string[] = [];

const alias: Record<string, string> = {
	'libre-reader': resolve(__dirname, './packages/libre-reader/src/'),
};

const packagesDir = resolve(__dirname, 'packages');
const packageNames = readdirSync(packagesDir);

for (const packageName of packageNames) {
	if (!BLACKLISTED_PACKAGES.includes(packageName) && packageName !== 'libre-reader') {
		alias[`@libre-reader/${packageName}`] = resolve(__dirname, `./packages/${packageName}/src/`);
	}
}

export { alias };
