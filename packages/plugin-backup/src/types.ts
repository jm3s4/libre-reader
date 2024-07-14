import type { LibreReader } from '@libre-reader/core';

export type PluginBackupConfigItem<StoreDataType = unknown> = {
	store: string;
	label?: string;
	exportFileName?: string;
	importCallback(reader: LibreReader, data: StoreDataType): Promise<void>;
};

export type PluginBackupConfig = {
	items?: PluginBackupConfigItem[];
};
