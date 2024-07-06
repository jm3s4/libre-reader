import type { Setting } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html } from 'uhtml/preactive';

export function FieldLabel(param: Setting) {
	return html`
		<label
			data-libre-reader-element="setting-label"
			for="${param.id}"
		>
			${param.label}
			${
				param.htmlLabelHint
					? html`
						<sl-tooltip>
							<div
								slot="content"
								.innerHTML=${DOMPurify.sanitize(param.htmlLabelHint ?? '')}
							></div>
							<iconify-icon icon="carbon:help"></iconify-icon>
						</sl-tooltip>
					`
					: ''
			}
		</label>
	`;
}
