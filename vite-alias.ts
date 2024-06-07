// TODO: Workaround for https://github.com/unjs/unbuild/issues/121 and https://github.com/unjs/jiti/issues/150

import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const BLACKLISTED_PACKAGES: string[] = [];

const alias: Record<string, string> = {
	lectora: resolve(__dirname, './packages/lectora/src/'),
};

const packagesDir = resolve(__dirname, 'packages');
const packageNames = readdirSync(packagesDir);

for (const packageName of packageNames) {
	if (!BLACKLISTED_PACKAGES.includes(packageName) && packageName !== 'lectora') {
		alias[`@lectora/${packageName}`] = resolve(__dirname, `./packages/${packageName}/src/`);
	}
}

export { alias };
