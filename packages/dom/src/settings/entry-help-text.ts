import type { SettingsEntry } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, html } from 'uhtml/preactive';

export function EntryHelpText(entry: SettingsEntry): Hole {
	return html`
		<p
			data-libre-reader-element="settings-entry-help-text"
			.innerHTML=${DOMPurify.sanitize(entry.htmlHelpText ?? '')}
		></p>
	`;
}
