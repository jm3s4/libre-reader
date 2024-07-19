import type { LibreReader } from '@libre-reader/core';
import { withDisplay } from './display.ts';
import './shoelace.ts';
import { withToolbar } from './toolbar/toolbar.ts';

export { withControls } from './controls.ts';
export { withProgress } from './progress.ts';
export { withSettings } from './settings/settings.ts';

type LibreReaderMountOptions = {
	attachTo: Element | null | undefined;
};

type LibreReaderMountExtension = (reader: LibreReader, container: Element) => void;

const SUPPORTED_HTML_ELEMENTS = new Set(['MAIN', 'SECTION', 'ARTICLE', 'DIV', 'SPAN']);

export function mountReader(
	reader: LibreReader,
	options: LibreReaderMountOptions,
	extensions?: LibreReaderMountExtension[],
) {
	const { attachTo } = options;
	const mountExtensions = [withToolbar(), withDisplay(), ...(extensions || [])];

	if (!reader) {
		throw new Error(
			'A LibreReader instance is required. Make sure to pass in a valid instance using the `createReader` factory function.',
		);
	}
	if (!attachTo) {
		throw new TypeError(
			'A valid HTML element is required to mount the reader. Make sure to pass a valid element using the `attachTo` option. ',
		);
	}
	if (!SUPPORTED_HTML_ELEMENTS.has(attachTo.tagName)) {
		throw new Error(
			`Unsupported element: ${attachTo.tagName}. Valid elements are: ${Array.from(SUPPORTED_HTML_ELEMENTS).join(', ')}`,
		);
	}

	attachTo.setAttribute('data-libre-reader-element', 'reader');

	const cleanupFunctions: (() => void)[] = [];

	for (const mountExtension of mountExtensions) {
		const cleanup = mountExtension(reader, attachTo);
		if (typeof cleanup === 'function') {
			cleanupFunctions.push(cleanup);
		}
	}

	return async () => {
		for (const fn of cleanupFunctions) {
			fn();
		}

		await reader.dispose();
	};
}
