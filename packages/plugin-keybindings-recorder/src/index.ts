import {
	type ILibreReaderPluginDependencies,
	type KeyBinding,
	type SettingsEntryCustom,
	type StoreSettingsEntry,
	definePlugin,
} from '@libre-reader/core';
import { handleOnMount } from './handle-onmount.ts';
import { handleRender } from './handle-render.ts';

const SETTINGS_ENTRY_SCOPE = 'plugin-keybindings-recorder';

export default definePlugin(async (deps) => {
	const updateSettingsEntries = async () => await generateSettingsEntries(deps, 'update');

	await generateSettingsEntries(deps);

	deps.hooks.on('settings:sync', updateSettingsEntries);
	deps.hooks.on('keybindings:bind', updateSettingsEntries);
	deps.hooks.on('keybindings:unbind', updateSettingsEntries);
	deps.hooks.on('keybindings:clear', updateSettingsEntries);
});

async function generateSettingsEntries(
	deps: ILibreReaderPluginDependencies,
	operation: 'create' | 'update' = 'create',
) {
	const storedEntries = await getStoredEntries(deps);
	const keyBindings = deps.keyBindings.getAll();

	for (const keyBinding of keyBindings) {
		const storedValue = storedEntries.find((entry) => entry.id === keyBinding.id)?.value;
		const newEntry = createSettingsEntry(deps, keyBinding, storedValue);

		if (operation === 'update') {
			await deps.settings.updateEntry(keyBinding.id, newEntry);
		} else {
			await deps.settings.addEntry(newEntry);
		}

		remapKeyBindings(deps, keyBinding, newEntry.value);
	}
}

async function getStoredEntries(deps: ILibreReaderPluginDependencies): Promise<StoreSettingsEntry<string>[]> {
	const entries = await deps.settings.getEntriesFromStorage();
	return entries.filter(
		(entry): entry is StoreSettingsEntry<string> => entry.metadata?.scope === SETTINGS_ENTRY_SCOPE,
	);
}

function createSettingsEntry(
	deps: ILibreReaderPluginDependencies,
	keyBinding: KeyBinding,
	storedValue?: string,
): SettingsEntryCustom<string> {
	const value = storedValue ?? keyBinding.key;

	return {
		id: keyBinding.id,
		tab: 'Keyboard bindings',
		type: 'custom',
		label: keyBinding.name,
		value,
		metadata: {
			scope: SETTINGS_ENTRY_SCOPE,
		},
		render: () =>
			handleRender({
				commandName: keyBinding.name,
				currentBinding: value,
			}),
		onMount: (element) =>
			handleOnMount({
				element,
				onAccept: async (newKey) => {
					await deps.settings.updateEntry(keyBinding.id, { value: newKey });
					await generateSettingsEntries(deps, 'update');
				},
			}),
	};
}

function remapKeyBindings(deps: ILibreReaderPluginDependencies, keyBinding: KeyBinding, newKey: string) {
	deps.keyBindings.unbind(keyBinding.id, { emit: false });
	deps.keyBindings.bind({ ...keyBinding, key: newKey }, { overwrite: true, emit: false });
}
