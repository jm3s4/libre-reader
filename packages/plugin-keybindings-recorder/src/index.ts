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

export default definePlugin(async (reader) => {
	const updateSettingsEntries = async () => await generateSettingsEntries(reader, 'update');

	await generateSettingsEntries(reader);

	reader.events.on('keybindings:bind', updateSettingsEntries);
	reader.events.on('keybindings:unbind', updateSettingsEntries);
	reader.events.on('keybindings:clear', updateSettingsEntries);
});

async function generateSettingsEntries(reader: LibreReader, operation: 'create' | 'update' = 'create') {
	const keyBindings = reader.providers.keyBindings.getAll();

	for (const keyBinding of keyBindings) {
		const storedEntry = await reader.storage.get<StoreSettingsEntry<string>>('settings', keyBinding.id);
		const newEntry = createSettingsEntry(reader, keyBinding, storedEntry?.value);

		if (operation === 'update') {
			reader.settings.updateEntry(keyBinding.id, newEntry);
		} else {
			reader.settings.addEntry(newEntry);
		}

		remapKeyBindings(reader, keyBinding, newEntry.value);
	}
}

function createSettingsEntry(
	reader: LibreReader,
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
					reader.settings.updateEntry(keyBinding.id, { value: newKey });
					await generateSettingsEntries(reader, 'update');
				},
			}),
	};
}

function remapKeyBindings(reader: LibreReader, keyBinding: KeyBinding, newKey: string) {
	reader.providers.keyBindings.unbind(keyBinding.id, { emit: false });
	reader.providers.keyBindings.bind({ ...keyBinding, key: newKey }, { emit: false });
}
