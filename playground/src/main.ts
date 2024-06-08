import { Parser } from '@librereader/parser-plain';
import pluginZenMode from '@librereader/plugin-zen-mode';
import { Reader, effect, withInterfaceControls, withShortcuts } from 'librereader';

import '@unocss/reset/tailwind.css';
import 'virtual:uno.css';
import './style.css';

const ui = {
	app: document.querySelector<HTMLDivElement>('#app') as HTMLDivElement,
	display: document.querySelector<HTMLDivElement>('#app-display') as HTMLDivElement,
	controls: document.querySelector<HTMLDivElement>('#app-controls') as HTMLDivElement,
};

const nodes = new Parser('Hello, everyone! This is LibreReader with plain parser for testing purposes 😸').getNodes();
const reader = new Reader(
	nodes,
	{
		plugins: [
			pluginZenMode({
				focusElement: ui.app,
			}),
		],
	},
	[withShortcuts(), withInterfaceControls()],
);

(() => {
	const sectionControls = Object.entries(reader.registry.interfaceControls?.controls ?? {});

	for (const [position, controls] of sectionControls) {
		for (const control of controls) {
			const button = document.createElement('button');
			button.id = control.id;
			button.textContent = control.text ?? '';
			button.addEventListener('click', control.runFn);
			ui.controls.querySelector(`#app-controls-${position}`)?.appendChild(button);
		}
	}
})();

effect(() => {
	ui.display.textContent = reader.value;
});

effect(() => {
	document
		.querySelector('#controlToggleRepeat')
		?.setAttribute('data-librereader-control-toggle-active', String(reader.isRepeating));

	document.querySelector('#controlToggleZenMode')?.setAttribute('data-librereader-control-toggle-active', String());
});
