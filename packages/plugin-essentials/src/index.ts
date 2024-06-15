import consola from 'consola';
import { type Action, type Control, type LibreReader, type Shortcut, definePlugin } from 'librereader';

const DEFAULT_KEYBOARD_SHORTCUTS: Shortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => reader.togglePlay(),
	},
	{
		key: 'left',
		name: 'Previous',
		runFn: (reader: LibreReader) => reader.goBack(),
	},
	{
		key: 'right',
		name: 'Next',
		runFn: (reader: LibreReader) => reader.goForward(),
	},
	{
		key: 'r',
		name: 'Toggle Repeat',
		runFn: (reader: LibreReader) => reader.toggleRepeat(),
	},
	{
		key: 'home',
		name: 'Go to start',
		runFn: (reader: LibreReader) => reader.goToStart(),
	},
	{
		key: 'end',
		name: 'Go to end',
		runFn: (reader: LibreReader) => reader.goToEnd(),
	},
];

const DEFAULT_MEDIA_CONTROLS: Control[] = [
	// left

	// center
	{
		id: 'control-go-to-start',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'Start',
		tooltip: 'Go to the start of the text',
		onClick: (_, reader: LibreReader) => reader.goToStart(),
	},
	{
		id: 'control-go-back',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-back',
		tooltip: 'Go to the previous word',
		onClick: (_, reader: LibreReader) => reader.goBack(),
	},
	{
		if: (reader: LibreReader) => reader.isPlaying,
		id: 'control-pause',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:pause',
		tooltip: 'Pause',
		onClick: (_, reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.isPlaying,
		id: 'control-play',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:play',
		tooltip: 'Play',
		onClick: (_, reader: LibreReader) => reader.play(),
	},
	{
		id: 'control-go-forward',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-forward',
		tooltip: 'Go to the next word',
		onClick: (_, reader: LibreReader) => reader.goForward(),
	},
	{
		id: 'control-go-to-end',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'End',
		tooltip: 'Go to the end of the text',
		onClick: (_, reader: LibreReader) => reader.goToEnd(),
	},

	// right
	{
		id: 'control-repeat',
		type: 'toggle',
		variant: 'default',
		position: 'right',
		icon: 'carbon:repeat',
		tooltip: 'Toggle repeating the text',
		onClick: (_, reader: LibreReader) => reader.toggleRepeat(),
	},
];

const DEFAULT_ACTIONS: Action[] = [
	{
		id: 'action-copy-to-clipboard',
		type: 'button',
		variant: 'ghost',
		position: 'top',
		icon: 'carbon:copy',
		tooltip: 'Copy current text to clipboard',
		onClick: (_, reader: LibreReader) => {
			navigator.clipboard.writeText(reader.currentValue);
			reader.eventManager.emit('plugin:essentials:copyToClipboard');
		},
	},
];

export default definePlugin('essentials', (reader) => {
	if (typeof document === 'undefined') {
		consola.error('The plugin "essentials" requires the document to be available.');
		return;
	}

	const { shortcuts: providerShortcuts, actions: providerActions, controls: providerControls } = reader.providers;

	if (!providerShortcuts) {
		consola.error('The plugin "essentials" requires the provider "shortcuts" to be registered.');
		return;
	}

	if (!providerActions) {
		consola.error('The plugin "essentials" requires the provider "actions" to be registered.');
		return;
	}

	if (!providerControls) {
		consola.error('The plugin "essentials" requires the provider "controls" to be registered.');
		return;
	}

	for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
		providerShortcuts.addShortcut(shortcut);
	}

	for (const action of DEFAULT_ACTIONS) {
		providerActions.addAction(action);
		providerActions.updateOptions({ topActionsAlignment: 'right' });
	}

	for (const control of DEFAULT_MEDIA_CONTROLS) {
		providerControls.addControl(control);
	}

	function handleMouseWheel(event: WheelEvent) {
		const delta = Math.sign(event.deltaY);

		if (providerShortcuts?.options.mouse.isScrollInverted) {
			delta > 0 ? reader.goBack() : reader.goForward();
		} else {
			delta > 0 ? reader.goForward() : reader.goBack();
		}
	}

	if (providerShortcuts.options.mouse.isScrollGesturesEnabled) {
		document.addEventListener('wheel', handleMouseWheel);
	}

	return () => {
		for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
			providerShortcuts.removeShortcut(shortcut.key);
		}

		for (const action of DEFAULT_ACTIONS) {
			providerActions.removeAction(action.id);
		}

		for (const control of DEFAULT_MEDIA_CONTROLS) {
			providerControls.removeControl(control.id);
		}

		document.removeEventListener('wheel', handleMouseWheel);
	};
});
