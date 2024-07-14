type HandleRenderOptions = {
	commandName: string;
	currentBinding: string;
};

const RENDER_PREFIX_ID = 'libre-reader-plugin-keybindings-recorder';
export const RENDER_DIALOG_ID = `${RENDER_PREFIX_ID}-dialog`;
export const RENDER_CANCEL_BUTTON_ID = `${RENDER_PREFIX_ID}-cancel-button`;
export const RENDER_ACCEPT_BUTTON_ID = `${RENDER_PREFIX_ID}-accept-button`;
export const RENDER_RECORD_BUTTON_ID = `${RENDER_PREFIX_ID}-record-button`;
export const RENDER_RECORD_VALUE = `${RENDER_PREFIX_ID}-record-value`;

export function handleRender(options: HandleRenderOptions) {
	return `
        <sl-dialog 
            id="${RENDER_DIALOG_ID}"
            label="Record keyboard shortcut"
        >
            Press the keys combination to record a keyboard shortcut for the command ${options.commandName}.		            
            
            <div id="${RENDER_RECORD_VALUE}" style="text-align: center; margin-top: var(--sl-spacing-large); font-size: var(--sl-font-size-2x-large);">
            </div>

            <sl-button 
                id="${RENDER_CANCEL_BUTTON_ID}"
                slot="footer"				
            >
                Cancel
            </sl-button>

            <sl-button 
                id="${RENDER_ACCEPT_BUTTON_ID}"
                variant="primary"
				slot="footer"				
            >
                Accept
            </sl-button>
        </sl-dialog>

        <sl-button 
            id="${RENDER_RECORD_BUTTON_ID}"
            style="width: 100%;"
        >
            ${options.currentBinding}
        </sl-button>
    `;
}
