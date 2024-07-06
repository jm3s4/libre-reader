import type { LibreReader } from '@libre-reader/core';
import { mountControls } from './controls.ts';
import { mountDisplay } from './display.ts';
import { mountProgress } from './progress.ts';
import { mountToolbar } from './toolbar/toolbar.ts';

import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/button/button.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/checkbox/checkbox.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/color-picker/color-picker.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/dialog/dialog.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/drawer/drawer.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/dropdown/dropdown.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/input/input.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/menu/menu.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/option/option.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/radio-button/radio-button.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/radio-group/radio-group.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/radio/radio.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/range/range.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/select/select.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/switch/switch.js';
import 'https://cdn.jsdelivr.net/npm/@shoelace-style/shoelace@2.15.1/cdn/components/tooltip/tooltip.js';
import { mountParameters } from './parameters.ts';

type LibreReaderMountOptions = {
	attachTo: Element | null | undefined;
};

const SUPPORTED_HTML_ELEMENTS = new Set(['MAIN', 'SECTION', 'ARTICLE', 'DIV', 'SPAN']);

export function mountReader(reader: LibreReader, options: LibreReaderMountOptions) {
	const { attachTo } = options;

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

	const parametersContainer = document.createElement('div');
	parametersContainer.setAttribute('data-libre-reader-element', 'parameters');
	attachTo.append(parametersContainer);
	mountParameters(reader, parametersContainer);

	const toolbarContainer = document.createElement('div');
	toolbarContainer.setAttribute('data-libre-reader-element', 'toolbar');
	attachTo.append(toolbarContainer);
	mountToolbar(reader, toolbarContainer);

	const displayContainer = document.createElement('div');
	displayContainer.setAttribute('data-libre-reader-element', 'display');
	attachTo.append(displayContainer);
	mountDisplay(reader, displayContainer);

	const progressContainer = document.createElement('div');
	progressContainer.setAttribute('data-libre-reader-element', 'progress');
	attachTo.append(progressContainer);
	const cleanupProgress = mountProgress(reader, progressContainer);

	const controlsContainer = document.createElement('div');
	controlsContainer.setAttribute('data-libre-reader-element', 'controls');
	attachTo.append(controlsContainer);
	mountControls(reader, controlsContainer);

	return () => {
		cleanupProgress();

		reader.dispose();
	};
}
