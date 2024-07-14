import type { PluginBackupConfigItem } from './types.ts';

export const RENDER_IMPORT_ID = (store: string) => `${store}-import-button`;
export const RENDER_EXPORT_ID = (store: string) => `${store}-export-button`;
export const RENDER_RESET_ID = (store: string) => `${store}-reset-button`;
export const RENDER_RESET_CONFIRM_ID = (store: string) => `${store}-reset-confirm`;
export const RENDER_RESET_CANCEL_ID = (store: string) => `${store}-reset-cancel`;
export const RENDER_RESET_ACCEPT_ID = (store: string) => `${store}-reset-accept`;

export function handleRender(item: PluginBackupConfigItem) {
	const itemName = item.label?.toLowerCase() ?? item.store;

	return ` 
        <sl-dialog
            id="${RENDER_RESET_CONFIRM_ID(item.store)}"
            label="Reset ${itemName}"
        >
            Resetting '${itemName}' will erase your current progress. If you want to save it, please
            click "Export" before proceeding. This action cannot be reversed. Are you sure you want to reset?

            <sl-button
                slot="footer"
                id="${RENDER_RESET_CANCEL_ID(item.store)}"
            >
                Cancel
            </sl-button>
            <sl-button
                slot="footer"
                variant="primary"
                id="${RENDER_RESET_ACCEPT_ID(item.store)}"
            >
                Yes, reset it
            </sl-button>
        </sl-dialog>
        
        <sl-button 
            id="${RENDER_IMPORT_ID(item.store)}"             
            style="width: 100%; margin-bottom: 0.5rem;"
        >
            <iconify-icon icon="carbon:document-import"></iconify-icon>
            Import
        </sl-button>
        <sl-button 
            id="${RENDER_EXPORT_ID(item.store)}"             
            style="width: 100%; margin-bottom: 0.5rem;"
        >
            <iconify-icon icon="carbon:export"></iconify-icon>
            Export
        </sl-button>
        <sl-button 
            id="${RENDER_RESET_ID(item.store)}"             
            style="width: 100%;"
        >                
            <iconify-icon icon="carbon:reset"></iconify-icon>
            Reset
        </sl-button>        
    `;
}
