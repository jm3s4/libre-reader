import type { SettingsField } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html } from 'uhtml/preactive';

export function FieldHelpText(field: SettingsField) {
	return html`
		<p
			data-libre-reader-element="setting-help-text"
			.innerHTML=${DOMPurify.sanitize(field.htmlHelpText ?? '')}
		></p>
	`;
}
