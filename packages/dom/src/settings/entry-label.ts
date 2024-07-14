import type { SettingsEntry } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, html } from 'uhtml/preactive';

export function EntryLabel(entry: SettingsEntry): Hole {
	return html`
		<label
			data-libre-reader-element="settings-entry-label"
			for="${entry.id}"
		>
			${entry.label}
			${
				entry.htmlLabelHint
					? html`
						<sl-tooltip>
							<div
								slot="content"
								.innerHTML=${DOMPurify.sanitize(entry.htmlLabelHint ?? '')}
							></div>
							<iconify-icon icon="carbon:help"></iconify-icon>
						</sl-tooltip>
					`
					: ''
			}
		</label>
	`;
}
