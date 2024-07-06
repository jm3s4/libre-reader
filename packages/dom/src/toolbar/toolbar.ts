import type { LibreReader } from '@libre-reader/core';
import { html, render } from 'uhtml/preactive';

export function mountToolbar(reader: LibreReader, container: HTMLElement) {
	const handleSearch = () => {
		reader.ctx.update(() => ({ isFocused: false }));
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const dialog = document.querySelector('data-libre-reader-element="search-dialog"') as any;
		dialog?.show();
	};

	const handleSettings = () => {
		reader.ctx.update(() => ({ isFocused: false }));
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		const drawer = document.querySelector('[data-libre-reader-element="settings-drawer"]') as any;
		drawer?.show();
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
