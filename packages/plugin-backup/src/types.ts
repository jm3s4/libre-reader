import type { ILibreReaderPluginDependencies } from '@libre-reader/core';

export type PluginBackupConfigItem<StoreDataType = unknown> = {
	store: string;
	label?: string;
	exportFileName?: string;
	importCallback(deps: ILibreReaderPluginDependencies, data: StoreDataType): Promise<void>;
};

export type PluginBackupConfig = {
	items?: PluginBackupConfigItem[];
};
