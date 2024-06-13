import {
	type InterfaceAction,
	type InterfaceControl,
	type KeyboardShortcut,
	type LibreReader,
	definePlugin,
} from 'librereader';

const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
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

const DEFAULT_MEDIA_CONTROLS: InterfaceControl[] = [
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

const DEFAULT_ACTIONS: InterfaceAction[] = [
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
		throw new Error('The plugin "essentials" requires the document to be available.');
	}

	const shortcutsProvider = reader.providers.shortcuts;
	const interfaceActionsProvider = reader.providers.interfaceActions;
	const interfaceControlsProvider = reader.providers.interfaceControls;

	if (!shortcutsProvider) {
		throw new Error('The plugin "essentials" requires the provider "shortcuts" to be registered.');
	}

	if (!interfaceActionsProvider) {
		throw new Error('The plugin "essentials" requires the provider "interfaceActions" to be registered.');
	}

	if (!interfaceControlsProvider) {
		throw new Error('The plugin "essentials" requires the provider "interfaceControls" to be registered.');
	}

	for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
		shortcutsProvider.addKeyboardShortcut(shortcut);
	}

	for (const action of DEFAULT_ACTIONS) {
		interfaceActionsProvider.addAction(action);
		interfaceActionsProvider.updateOptions({ topActionsAlignment: 'right' });
	}

	for (const control of DEFAULT_MEDIA_CONTROLS) {
		interfaceControlsProvider.addControl(control);
	}

	function hanleMouseWheel(event: WheelEvent) {
		const delta = Math.sign(event.deltaY);
		console.log(delta);

		if (shortcutsProvider?.options.mouse.isScrollInverted) {
			delta > 0 ? reader.goBack() : reader.goForward();
		} else {
			delta > 0 ? reader.goForward() : reader.goBack();
		}
	}

	if (shortcutsProvider.options.mouse.isScrollGesturesEnabled) {
		console.log(document);
		document.addEventListener('wheel', hanleMouseWheel);
	}

	return () => {
		for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
			shortcutsProvider.removeKeyboardShortcut(shortcut.key);
		}

		for (const action of DEFAULT_ACTIONS) {
			interfaceActionsProvider.removeAction(action.id);
		}

		for (const control of DEFAULT_MEDIA_CONTROLS) {
			interfaceControlsProvider.removeControl(control.id);
		}

		document.removeEventListener('wheel', hanleMouseWheel);
	};
});
