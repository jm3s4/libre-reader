import type { LibreReader } from '@libre-reader/core';
import { html, render } from 'uhtml/preactive';
import { renderParametersDrawer } from './toolbar-parameters.ts';
import { renderSearchDialog } from './toolbar-search.ts';

export function mountToolbar(reader: LibreReader, container: HTMLElement) {
	const handleSearch = () => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const dialog = document.querySelector('#search-dialog') as any;
		dialog?.show();
	};

	const handleParameters = () => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const drawer = document.querySelector('#parameters-drawer') as any;
		drawer?.show();
	};

	render(
		container,
		() => html`
			${renderSearchDialog(reader)} ${renderParametersDrawer(reader)}

			<div data-libre-reader-element="toolbar-container">
				<div data-libre-reader-element="toolbar-left"></div>

				<div data-libre-reader-element="toolbar-center"></div>

				<div data-libre-reader-element="toolbar-right">
					<sl-button
						size="small"
						@click=${handleSearch}
					>
						<iconify-icon icon="carbon:search"></iconify-icon>
						Search...
					</sl-button>

					<sl-button
						size="small"
						@click=${handleParameters}
					>
						<iconify-icon icon="carbon:settings-adjust"></iconify-icon>
						Parameters
					</sl-button>
				</div>
			</div>
		`,
	);
}
