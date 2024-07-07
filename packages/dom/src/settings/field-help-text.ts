import type { SettingsField } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, html } from 'uhtml/preactive';

export function FieldHelpText(field: SettingsField): Hole {
	return html`
		<p
			data-libre-reader-element="setting-help-text"
			.innerHTML=${DOMPurify.sanitize(field.htmlHelpText ?? '')}
		></p>
	`;
}
