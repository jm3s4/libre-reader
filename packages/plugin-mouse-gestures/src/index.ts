import {
	type ILibreReaderPluginDependencies,
	type SettingsEntry,
	type SettingsEntrySelect,
	definePlugin,
} from '@libre-reader/core';

export default definePlugin(async (deps) => {
	await generateSettingsEntries(deps);

	function handleWheel(event: WheelEvent) {
		if (!deps.context.state.isFocused) {
			return;
		}

		const isWheelEnabled = deps.settings.getEntryValue('mouse-gestures-is-wheel-enabled');
		if (!isWheelEnabled) {
			return;
		}

		const isWheelInverted = deps.settings.getEntryValue('mouse-gestures-is-wheel-inverted');
		if (event.deltaY > 0) {
			isWheelInverted ? deps.goBackward() : deps.goForward();
		} else if (event.deltaY < 0) {
			isWheelInverted ? deps.goForward() : deps.goBackward();
		}
	}

	function handleMiddleClick(event: MouseEvent) {
		if (!deps.context.state.isFocused) {
			return;
		}

		let actionEntry: SettingsEntrySelect | undefined;
		let isEnabled = false;

		if (event.button === 1) {
			isEnabled = deps.settings.getEntryValue('mouse-gestures-is-middle-click-enabled');
			actionEntry = deps.settings.getEntry<SettingsEntrySelect>('mouse-gestures-middle-click-action');
		} else if (event.button === 3) {
			isEnabled = deps.settings.getEntryValue('mouse-gestures-is-side-button-back-enabled');
			actionEntry = deps.settings.getEntry<SettingsEntrySelect>('mouse-gestures-side-button-back-action');
		} else if (event.button === 4) {
			isEnabled = deps.settings.getEntryValue('mouse-gestures-is-side-button-forward-enabled');
			actionEntry = deps.settings.getEntry<SettingsEntrySelect>('mouse-gestures-side-button-forward-action');
		}

		if (isEnabled && actionEntry) {
			const { actionFn } =
				actionEntry.options.find((option) => option.value === actionEntry.value)?.metadata ?? {};

			if (typeof actionFn === 'function') {
				actionFn();
			}
		}
	}

	window.addEventListener('wheel', handleWheel);
	window.addEventListener('mousedown', handleMiddleClick);

	return () => {
		window.removeEventListener('wheel', handleWheel);
		window.removeEventListener('mousedown', handleMiddleClick);
	};
});

async function generateSettingsEntries(deps: ILibreReaderPluginDependencies) {
	const settingsEntries: SettingsEntry[] = [
		{
			tab: 'Mouse gestures',
			group: 'Mouse wheel',
			type: 'switch',
			id: 'mouse-gestures-is-wheel-enabled',
			label: 'Enable mouse wheel gesture',
			value: true,
		},
		{
			if: () => deps.settings.getEntryValue<boolean>('mouse-gestures-is-wheel-enabled'),
			tab: 'Mouse gestures',
			group: 'Mouse wheel',
			type: 'switch',
			id: 'mouse-gestures-is-wheel-inverted',
			label: 'Invert mouse wheel direction',
			value: false,
		},
		{
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'switch',
			id: 'mouse-gestures-is-middle-click-enabled',
			label: 'Enable middle click',
			value: true,
		},
		{
			if: () => deps.settings.getEntryValue<boolean>('mouse-gestures-is-middle-click-enabled'),
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'select',
			id: 'mouse-gestures-middle-click-action',
			label: 'Middle click action',
			options: getReaderActions(deps),
			value: 'toggle-play',
		},
		{
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'switch',
			id: 'mouse-gestures-is-side-button-back-enabled',
			label: 'Enable side button (back)',
			value: true,
		},
		{
			if: () => deps.settings.getEntryValue<boolean>('mouse-gestures-is-side-button-back-enabled'),
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'select',
			id: 'mouse-gestures-side-button-back-action',
			label: 'Side button (back) action',
			options: getReaderActions(deps),
			value: 'go-to-start',
		},
		{
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'switch',
			id: 'mouse-gestures-is-side-button-forward-enabled',
			label: 'Enable side button (forward)',
			value: true,
		},
		{
			if: () => deps.settings.getEntryValue<boolean>('mouse-gestures-is-side-button-forward-enabled'),
			tab: 'Mouse gestures',
			group: 'Mouse buttons',
			type: 'select',
			id: 'mouse-gestures-side-button-forward-action',
			label: 'Side button (forward) action',
			options: getReaderActions(deps),
			value: 'go-to-end',
		},
	];

	for (const entry of settingsEntries) {
		const storedEntry = await deps.settings.getEntryFromStorage(entry.id);
		await deps.settings.addEntry({ ...entry, value: storedEntry?.value ?? entry.value } as SettingsEntry);
	}
}

function getReaderActions(deps: ILibreReaderPluginDependencies) {
	return [
		{
			label: 'Toggle play',
			value: 'toggle-play',
			metadata: {
				actionFn: deps.togglePlay,
			},
		},
		{
			label: 'Play',
			value: 'play',
			metadata: {
				actionFn: deps.play,
			},
		},
		{
			label: 'Pause',
			value: 'pause',
			metadata: {
				actionFn: deps.pause,
			},
		},
		{
			label: 'Go to the start',
			value: 'go-to-start',
			metadata: {
				actionFn: deps.goToStart,
			},
		},
		{
			label: 'Go to the end',
			value: 'go-to-end',
			metadata: {
				actionFn: deps.goToEnd,
			},
		},
		{
			label: 'Go backward',
			value: 'go-backward',
			metadata: {
				actionFn: deps.goBackward,
			},
		},
		{
			label: 'Go forward',
			value: 'go-forward',
			metadata: {
				actionFn: deps.goForward,
			},
		},
	];
}
