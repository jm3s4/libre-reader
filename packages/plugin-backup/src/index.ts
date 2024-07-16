import { type ILibreReaderPluginDependencies, type SettingsEntryCustom, definePlugin } from '@libre-reader/core';
import { handleOnMount } from './handle-onmount.ts';
import { handleRender } from './handle-render.ts';
import { exportStore } from './store-export.ts';
import { importStore } from './store-import.ts';
import { resetStore } from './store-reset.ts';
import type { PluginBackupConfig, PluginBackupConfigItem } from './types.ts';

const SETTINGS_ENTRY_SCOPE = 'plugin-backup';

export default definePlugin<PluginBackupConfig>(async (deps, config) => {
	const items = config?.items ?? [];

	for (const item of items) {
		const entry = createSettingsEntry(deps, item);
		await deps.settings.addEntry(entry);
	}
});

export function createBackupItem<StoreDataType>(item: PluginBackupConfigItem<StoreDataType>): PluginBackupConfigItem {
	return {
		store: item.store,
		label: item.label,
		importCallback: item.importCallback,
	};
}

function createSettingsEntry(deps: ILibreReaderPluginDependencies, item: PluginBackupConfigItem): SettingsEntryCustom {
	return {
		id: item.store,
		tab: 'Backup',
		type: 'custom',
		group: item.label,
		label: '',
		value: '',
		persist: false,
		metadata: {
			scope: SETTINGS_ENTRY_SCOPE,
		},
		render: () => handleRender(item),
		onMount: (element) =>
			handleOnMount({
				item,
				element,
				onImport: async () => {
					await importStore(deps, item);
				},
				onExport: async () => {
					await exportStore(deps, item);
				},
				onReset: async () => {
					await resetStore(deps, item);
				},
			}),
	};
}
