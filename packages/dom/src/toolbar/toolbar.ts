import type { LibreReader } from '@libre-reader/core';
import type SlDialog from '@shoelace-style/shoelace/dist/components/dialog/dialog.component.js';
import type SlDrawer from '@shoelace-style/shoelace/dist/components/drawer/drawer.component.js';
import { html, render } from 'uhtml/preactive';

export function withToolbar() {
	return (reader: LibreReader, container: Element): void => {
		const toolbarContainer = document.createElement('div');
		toolbarContainer.setAttribute('data-libre-reader-element', 'toolbar');
		container.append(toolbarContainer);
		mountToolbar(reader, toolbarContainer);
	};
}

export function mountToolbar(reader: LibreReader, container: Element): void {
	const handleSearch = () => {
		reader.pause();
		reader.context.update(() => ({ isFocused: false }));
		document.querySelector<SlDialog>('data-libre-reader-element="search-dialog"')?.show();
	};

	const handleSettings = () => {
		reader.pause();
		reader.context.update(() => ({ isFocused: false }));
		document.querySelector<SlDrawer>('[data-libre-reader-element="settings-drawer"]')?.show();
	};

	render(
		container,
		() => html`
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
						@click=${handleSettings}
					>
						<iconify-icon icon="carbon:settings-adjust"></iconify-icon>
						Settings
					</sl-button>
				</div>
			</div>
		`,
	);
}
