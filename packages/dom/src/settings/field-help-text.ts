import type { Setting } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html } from 'uhtml/preactive';

export function FieldHelpText(param: Setting) {
	return html`
		<p
			data-libre-reader-element="setting-help-text"
			.innerHTML=${DOMPurify.sanitize(param.htmlHelpText ?? '')}
		></p>
	`;
}
