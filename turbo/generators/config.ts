import type { PlopTypes } from '@turbo/gen';
import { kebabCase } from 'scule';

function generator(plop: PlopTypes.NodePlopAPI) {
	plop.setGenerator('package', {
		description: 'Add a new package',
		prompts: [
			{
				type: 'input',
				name: 'name',
				message: 'Enter the name of the package:',
				validate: (value) => {
					if (value.trim().length === 0) {
						return 'This prompt is required.';
					}

					// biome-ignore lint/nursery/useTopLevelRegex: <explanation>
					if (!value.match(/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/)) {
						return 'Please enter a name without special characters.';
					}

					return true;
				},
				transformer: (value) => kebabCase(value),
			},
			{
				type: 'input',
				name: 'description',
				message: 'Enter a description for the package:',
				validate: (value) => {
					const isEmpty = !value || (typeof value === 'string' && value.trim().length === 0);

					if (isEmpty) {
						return 'This prompt is required.';
					}

					return true;
				},
			},
		],
		actions: [
			{
				type: 'add',
				path: 'packages/{{name}}/build.config.ts',
				templateFile: 'templates/package/build.config.ts.hbs',
			},
			{
				type: 'add',
				path: 'packages/{{name}}/package.json',
				templateFile: 'templates/package/package.json.hbs',
			},
			{
				type: 'add',
				path: 'packages/{{name}}/README.md',
				templateFile: 'templates/package/README.md.hbs',
			},
			{
				type: 'add',
				path: 'packages/{{name}}/CHANGELOG.md',
				templateFile: 'templates/package/CHANGELOG.md.hbs',
			},
			{
				type: 'add',
				path: 'packages/{{name}}/src/index.ts',
				templateFile: 'templates/package/src/index.ts.hbs',
			},
			{
				type: 'add',
				path: 'packages/{{name}}/test/index.test.ts',
				templateFile: 'templates/package/test/index.test.ts.hbs',
			},
		],
	});
}

module.exports = generator;
