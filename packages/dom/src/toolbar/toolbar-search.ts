import type { LibreReader } from '@libre-reader/core';
import { html } from 'uhtml/preactive';

export function renderSearchDialog(reader: LibreReader) {
	const { ctx, api } = reader;

	return html`
		<sl-dialog
			data-libre-reader-element="search-dialog"
			label="Search"
			class="dialog-header-actions"
		>
			<sl-icon-button
				class="new-window"
				slot="header-actions"
				name="box-arrow-up-right"
			></sl-icon-button>
			Lorem ipsum dolor sit amet, consectetur adipiscing elit.
		</sl-dialog>
	`;
}
