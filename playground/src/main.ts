import { Parser } from '@librereader/parser-plain';
import pluginVimMode from '@librereader/plugin-vim-mode';
import pluginZenMode from '@librereader/plugin-zen-mode';
import { type InterfaceControl, Reader, effect, provideInterfaceControls, provideShortcuts } from 'librereader';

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
			pluginVimMode({
				shouldRemapBindings: true,
			}),
			pluginZenMode({
				focusElement: ui.app,
			}),
		],
	},
	[provideShortcuts(), provideInterfaceControls()],
);

effect(() => {
	ui.display.textContent = reader.value;
});

effect(() => {
	const isRepeating = reader.isRepeating;

	document
		.querySelector('#controlToggleRepeat')
		?.setAttribute('data-librereader-control-toggle-active', String(isRepeating));
});

reader.on('zenMode', (isZenMode) => {
	document
		.querySelector('#controlToggleZenMode')
		?.setAttribute('data-librereader-control-toggle-active', String(isZenMode));
});

function renderControls() {
	const controlGroups = [
		{
			controls: reader.providers.interfaceControls?.controlsLeft ?? [],
			elementId: '#app-controls-left',
		},
		{
			controls: reader.providers.interfaceControls?.controlsCenter ?? [],
			elementId: '#app-controls-center',
		},
		{
			controls: reader.providers.interfaceControls?.controlsRight ?? [],
			elementId: '#app-controls-right',
		},
	];

	const createButton = (control: InterfaceControl) => {
		const button = document.createElement('button');
		button.id = control.id;
		button.textContent = control.text ?? '';
		button.addEventListener('click', (event) => control.runFn(reader, event));
		return button;
	};

	for (const group of controlGroups) {
		const element = ui.controls.querySelector(group.elementId) as HTMLElement;
		element.innerHTML = '';

		for (const control of group.controls) {
			const button = createButton(control);
			element.appendChild(button);
		}
	}
}

renderControls();
