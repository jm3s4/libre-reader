import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldCustom(field: SettingsFieldCustom, reader: LibreReader): Hole {
	const templateString = field.render(reader);

	return html`
		${field.label ? FieldLabel(field) : ''}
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
						field.onMount?.(reader, el);
					});
				}
			}}
		></div>
	`;
}

export const FieldCustomMemo = memoize(FieldCustom);
