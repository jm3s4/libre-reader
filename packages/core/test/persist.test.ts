import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoreContextState } from '../src/context.ts';
import type { LibreReader } from '../src/reader.ts';
import type { SettingsEntry, StoreSettingsEntry } from '../src/settings.ts';
import { createMockReader } from './__mocks__/reader.ts';

vi.mock('perfect-debounce', () => ({
	debounce: vi.fn((fn) => fn),
}));

describe('setupPersistenceForContextState', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(() => {
		reader.dispose();
	});

	it('saves the context state whenever it changes', async () => {
		reader.context.update(() => ({
			checkpoint: 5,
		}));
		expect(await reader.storage.get<StoreContextState>('context', 'state')).toEqual(
			expect.objectContaining({
				checkpoint: 5,
			}),
		);

		reader.context.update(() => ({
			checkpoint: 10,
		}));
		expect(await reader.storage.get<StoreContextState>('context', 'state')).toEqual(
			expect.objectContaining({
				checkpoint: 10,
			}),
		);
	});
});

describe('setupPersistenceForSettings', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(() => {
		reader.dispose();
	});

	it('saves the settings entry to the storage when an entry is added', async () => {
		const testEntry: SettingsEntry = {
			id: 'test',
			type: 'text',
			label: 'Test',
			value: 'test',
			metadata: {
				foo: 'bar',
			},
		};

		reader.settings.addEntry(testEntry);
		expect(await reader.storage.get<StoreSettingsEntry>('settings', testEntry.id)).toEqual(
			expect.objectContaining({
				id: testEntry.id,
				value: testEntry.value,
				metadata: testEntry.metadata,
			}),
		);
	});

	it('saves the settings entry to the storage when an entry is updated', async () => {
		const testEntry: SettingsEntry = {
			id: 'test',
			type: 'text',
			label: 'Test',
			value: 'test',
			metadata: {
				foo: 'bar',
			},
		};

		reader.settings.addEntry(testEntry);
		expect(await reader.storage.get<StoreSettingsEntry>('settings', testEntry.id)).toEqual(
			expect.objectContaining({
				id: testEntry.id,
				value: testEntry.value,
				metadata: testEntry.metadata,
			}),
		);

		reader.settings.updateEntry(testEntry.id, { value: 'UPDATED!!!' });
		expect(await reader.storage.get<StoreSettingsEntry>('settings', testEntry.id)).toEqual(
			expect.objectContaining({
				id: testEntry.id,
				value: 'UPDATED!!!',
				metadata: testEntry.metadata,
			}),
		);
	});

	it('deletes the settings entry from the storage when an entry is deleted', async () => {
		const testEntry: SettingsEntry = {
			id: 'test',
			type: 'text',
			label: 'Test',
			value: 'test',
			metadata: {
				foo: 'bar',
			},
		};

		reader.settings.addEntry(testEntry);
		expect(await reader.storage.get<StoreSettingsEntry>('settings', testEntry.id)).toEqual(
			expect.objectContaining({
				id: testEntry.id,
				value: testEntry.value,
				metadata: testEntry.metadata,
			}),
		);

		reader.settings.deleteEntry((entry) => entry.id === testEntry.id);
		expect(await reader.storage.get<StoreSettingsEntry>('settings', testEntry.id)).toBeUndefined();
	});
});
