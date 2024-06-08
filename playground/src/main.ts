import { Parser } from '@lectora/parser-plain';
import pluginZenMode from '@lectora/plugin-zen-mode';
import { Reader, effect, withInterfaceControls, withShortcuts } from 'lectora';

import '@unocss/reset/tailwind.css';
import 'virtual:uno.css';
import './style.css';

const ui = {
	app: document.querySelector<HTMLDivElement>('#app') as HTMLDivElement,
	display: document.querySelector<HTMLDivElement>('#app-display') as HTMLDivElement,
	controls: document.querySelector<HTMLDivElement>('#app-controls') as HTMLDivElement,
};

const nodes = new Parser('Hello, everyone! This is Lectora with plain parser for testing purposes 😸').getNodes();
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
			button.textContent = control.text ?? '';
			button.addEventListener('click', control.runFn);
			ui.controls.querySelector(`#app-controls-${position}`)?.appendChild(button);
		}
	}
})();

effect(() => {
	ui.display.textContent = reader.value;
});
