import { Parser } from '@lectora/parser-plain';
import pluginShortcuts from '@lectora/plugin-shortcuts';
import { Reader, effect } from 'lectora';
import './style.css';

const app: HTMLDivElement = document.querySelector<HTMLDivElement>('#app') as HTMLDivElement;
const sectionDisplay: HTMLDivElement = app.querySelector('[data-type="display"]') as HTMLDivElement;

const nodes = new Parser('Hello, everyone! This is Lectora with plain parser for testing purposes 😸').getNodes();
const reader = new Reader(nodes, {
	plugins: [pluginShortcuts()],
});

setupControlsEvents();

effect(() => {
	updateValue(reader.value);
});

function updateValue(value: string) {
	sectionDisplay.textContent = value;
}

function setupControlsEvents() {
	const sectionControls: HTMLDivElement = app.querySelector('[data-type="controls"]') as HTMLDivElement;

	sectionControls.querySelector('[data-control="togglePlay"]')?.addEventListener('click', () => {
		reader.togglePlay();
	});
}
