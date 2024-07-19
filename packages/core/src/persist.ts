import { debounce } from 'perfect-debounce';
import type { StoreContextState } from './context.ts';
import type { LibreReader } from './reader.ts';
import type { SettingsEntry, StoreSettingsEntry } from './settings.ts';

const DEBOUNCE_DELAY_FOR_CONTEXT = 500;

const DEBOUNCE_DELAY_FOR_SETTINGS = 0;

export function setupPersistenceForContextState(reader: LibreReader) {
	const debouncedSave = debounce(async () => {
		try {
			await reader.storage.set<StoreContextState>('context', 'state', {
				checkpoint: reader.context.state.checkpoint,
				isFinished: reader.context.state.isFinished,
			});
		} catch (error) {
			throw new Error('Failed to save context', { cause: error });
		}
	}, DEBOUNCE_DELAY_FOR_CONTEXT);

	reader.context.subscribe(() => {
		debouncedSave();
	});
}

export function setupPersistenceForSettings(reader: LibreReader) {
	const debouncedSave = debounce(async (entry: StoreSettingsEntry) => {
		try {
			await reader.storage.set<StoreSettingsEntry>('settings', entry.id, entry);
		} catch (error) {
			throw new Error('Failed to save settings', { cause: error });
		}
	}, DEBOUNCE_DELAY_FOR_SETTINGS);

	const debouncedDelete = debounce(async (entriesIds: string[]) => {
		try {
			for (const id of entriesIds) {
				await reader.storage.delete('settings', id);
			}
		} catch (error) {
			throw new Error('Failed to delete settings', { cause: error });
		}
	}, DEBOUNCE_DELAY_FOR_SETTINGS);

	reader.events.on('settings:add', (entry: SettingsEntry) => {
		debouncedSave({
			id: entry.id,
			value: entry.value,
			metadata: entry.metadata ?? {},
		});
	});

	reader.events.on('settings:update', (entry: SettingsEntry) => {
		debouncedSave({
			id: entry.id,
			value: entry.value,
			metadata: entry.metadata ?? {},
		});
	});

	reader.events.on('settings:delete', (entriesIds: string[]) => {
		debouncedDelete(entriesIds);
	});
}
