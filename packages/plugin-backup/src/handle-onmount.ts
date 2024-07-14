import {
	RENDER_EXPORT_ID,
	RENDER_IMPORT_ID,
	RENDER_RESET_ACCEPT_ID,
	RENDER_RESET_CANCEL_ID,
	RENDER_RESET_CONFIRM_ID,
	RENDER_RESET_ID,
} from './handle-render.ts';
import type { PluginBackupConfigItem } from './types.ts';

type HandleOnMountOptions = {
	item: PluginBackupConfigItem;
	element: HTMLElement;
	onImport?: () => void;
	onExport?: () => void;
	onReset?: () => void;
};

export function handleOnMount({ item, element, onImport, onExport, onReset }: HandleOnMountOptions) {
	const importButton = element.querySelector(`#${RENDER_IMPORT_ID(item.store)}`);
	const exportButton = element.querySelector(`#${RENDER_EXPORT_ID(item.store)}`);
	const resetButton = element.querySelector(`#${RENDER_RESET_ID(item.store)}`);
	const resetConfirm = element.querySelector(`#${RENDER_RESET_CONFIRM_ID(item.store)}`);
	const resetCancel = element.querySelector(`#${RENDER_RESET_CANCEL_ID(item.store)}`);
	const resetAccept = element.querySelector(`#${RENDER_RESET_ACCEPT_ID(item.store)}`);

	importButton?.addEventListener('click', () => onImport?.());

	exportButton?.addEventListener('click', () => onExport?.());

	resetAccept?.addEventListener('click', () => onReset?.());

	resetButton?.addEventListener('click', () => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(resetConfirm as any)?.show();
	});

	resetCancel?.addEventListener('click', () => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(resetConfirm as any)?.hide();
	});
}
