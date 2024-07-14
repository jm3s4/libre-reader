import type { LibreReader, SettingsEntryCustom } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryCustom(entry: SettingsEntryCustom, reader: LibreReader): Hole {
	const templateString = entry.render?.(reader) ?? '';

	return html`
		${entry.label ? EntryLabel(entry) : ''}
		<div
			ref=${(el: HTMLElement | null) => {
				if (el) {
					// Clear previous content
					el.innerHTML = '';

					// Create a temporary container
					const temp = document.createElement('div');
					temp.innerHTML = templateString;

					// Move all child nodes from temp to el
					while (temp.firstChild) {
						el.appendChild(temp.firstChild);
					}

					// Call onMount with the populated element
					queueMicrotask(() => {
						entry.onMount?.(reader, el);
					});
				}
			}}
		></div>
	`;
}

export const EntryCustomMemo = memoize(EntryCustom);
