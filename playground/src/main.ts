import { Parser } from '@lectora/parser-plain';
import { Reader, effect } from 'lectora';
import './style.css';

const app: HTMLDivElement = document.querySelector<HTMLDivElement>('#app') as HTMLDivElement;
const sectionDisplay: HTMLDivElement = app.querySelector('[data-type="display"]') as HTMLDivElement;
const sectionProgress: HTMLDivElement = app.querySelector('[data-type="progress"]') as HTMLDivElement;

const nodes = new Parser('Hello, everyone! This is Lectora with plain parser for testing purposes 😸').getNodes();
const reader = new Reader(nodes);

setupControlsEvents();

effect(() => {
	console.log(reader.value);
	updateValue(reader.value);
});

function updateValue(value: string) {
	sectionDisplay.textContent = value;
}

function setupControlsEvents() {
	const sectionControls: HTMLDivElement = app.querySelector('[data-type="controls"]') as HTMLDivElement;

	sectionControls.querySelector('[data-control="togglePlay"]')?.addEventListener('click', () => {
		reader.togglePlay();

		console.log(reader.isFinished, reader.isPlaying);
	});
}
