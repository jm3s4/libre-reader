import type { SettingsField } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, html } from 'uhtml/preactive';

export function FieldLabel(field: SettingsField): Hole {
	return html`
		<label
			data-libre-reader-element="field-label"
			for="${field.id}"
		>
			${field.label}
			${
				field.htmlLabelHint
					? html`
						<sl-tooltip>
							<div
								slot="content"
								.innerHTML=${DOMPurify.sanitize(field.htmlLabelHint ?? '')}
							></div>
							<iconify-icon icon="carbon:help"></iconify-icon>
						</sl-tooltip>
					`
					: ''
			}
		</label>
	`;
}
