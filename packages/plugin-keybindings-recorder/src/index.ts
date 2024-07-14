import {
	type KeyBinding,
	type LibreReader,
	type SettingsEntryCustom,
	type StoreSettingsEntry,
	definePlugin,
} from '@libre-reader/core';
import { handleOnMount } from './handle-onmount.ts';
import { handleRender } from './handle-render.ts';

const SETTINGS_ENTRY_SCOPE = 'plugin-keybindings-recorder';

export default definePlugin('keybindings-recorder', async (reader) => {
	const updateSettingsEntries = async () => await generateSettingsEntries(reader, 'update');

	await generateSettingsEntries(reader);

	reader.on('settings:sync', updateSettingsEntries);
	reader.on('provider:keybindings:bind', updateSettingsEntries);
	reader.on('provider:keybindings:unbind', updateSettingsEntries);
	reader.on('provider:keybindings:clear', updateSettingsEntries);
});

async function generateSettingsEntries(reader: LibreReader, operation: 'create' | 'update' = 'create') {
	const storedEntries = await getStoredEntries(reader);
	const keyBindings = reader.api.keyBindings.getBindings();

	for (const keyBinding of keyBindings) {
		const storedValue = storedEntries.find((entry) => entry.id === keyBinding.id)?.value;
		const newEntry = createSettingsEntry(keyBinding, storedValue);

		if (operation === 'update') {
			await reader.settings.updateEntry(keyBinding.id, newEntry);
		} else {
			await reader.settings.addEntry(newEntry);
		}

		remapKeyBindings(reader, keyBinding, newEntry.value);
	}
}

async function getStoredEntries(reader: LibreReader): Promise<StoreSettingsEntry<string>[]> {
	const entries = await reader.settings.getEntriesFromStorage();
	return entries.filter(
		(entry): entry is StoreSettingsEntry<string> => entry.metadata?.scope === SETTINGS_ENTRY_SCOPE,
	);
}

function createSettingsEntry(keyBinding: KeyBinding, storedValue?: string): SettingsEntryCustom<string> {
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
		onMount: (reader, element) =>
			handleOnMount({
				element,
				onAccept: async (newKey) => {
					await reader.settings.updateEntry(keyBinding.id, { value: newKey });
					await generateSettingsEntries(reader, 'update');
				},
			}),
	};
}

function remapKeyBindings(reader: LibreReader, keyBinding: KeyBinding, newKey: string) {
	reader.api.keyBindings.remove(keyBinding.id, { emit: false });
	reader.api.keyBindings.add({ ...keyBinding, key: newKey }, { overwrite: true, emit: false });
}
