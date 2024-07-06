import type {
	LibreReader,
	Parameter,
	ParameterColor,
	ParameterNumber,
	ParameterRadioGroup,
	ParameterRange,
	ParameterSelect,
	ParameterText,
} from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, effect, html, render, signal } from 'uhtml/preactive';

export function mountParameters(reader: LibreReader, container: HTMLElement) {
	const { ctx, api } = reader;

	function Label(param: Parameter) {
		return html`
			<label
				data-libre-reader-element="parameter-label"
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

	function HelpText(param: Parameter) {
		return html`
			<p
				data-libre-reader-element="parameter-help-text"
				.innerHTML=${DOMPurify.sanitize(param.htmlHelpText ?? '')}
			></p>
		`;
	}

	function InputText(param: ParameterText) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).value;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			${Label(param)}
			<sl-input
				type="text"
				id="${param.id}"
				placeholder="${param.placeholder}"
				value="${param.value}"
				@input="${handler}"
			></sl-input>
		`;
	}

	function InputNumber(param: ParameterNumber) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).valueAsNumber;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			${Label(param)}
			<sl-input
				type="number"
				id="${param.id}"
				min="${param.min}"
				max="${param.max}"
				step="${param.step}"
				value="${param.value}"
				@input="${handler}"
			></sl-input>
		`;
	}

	function Range(param: ParameterRange) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).value;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			${Label(param)}
			<sl-range
				type="range"
				id="${param.id}"
				min="${param.min}"
				max="${param.max}"
				step="${param.step}"
				value="${param.value}"
				@sl-input="${handler}"
			></sl-range>
		`;
	}

	function Select(param: ParameterSelect) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).value;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			${Label(param)}
			<sl-select
				id="${param.id}"
				@change="${handler}"
			>
				${param.options.map((option) => {
					const value = typeof option === 'string' ? option : option.value;
					const label = typeof option === 'string' ? option : option.label;

					return html`<sl-option value="${value}">${label}</sl-option>`;
				})}
			</sl-select>
		`;
	}

	function RadioGroup(param: ParameterRadioGroup) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).value;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			${Label(param)}
			<sl-radio-group
				id="${param.id}"
				value="${param.value}"
				@sl-change="${handler}"
			>
				${param.options.map((option) => {
					const value = typeof option === 'string' ? option : option.value;
					const label = typeof option === 'string' ? option : option.label;

					if (param.variant === 'button') {
						return html`<sl-radio-button value="${value}">${label}</sl-radio-button>`;
					}

					return html`<sl-radio value="${value}">${label}</sl-radio>`;
				})}
			</sl-radio-group>
		`;
	}

	function Checkbox(param: Parameter) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).checked;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			<sl-checkbox
				id="${param.id}"
				@sl-change="${handler}"
			>
			</sl-checkbox>
			${Label(param)}
		`;
	}

	function Switch(param: Parameter) {
		const handler = (event: Event) => {
			const value = (event.target as HTMLInputElement).checked;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			<sl-switch
				id="${param.id}"
				@sl-change="${handler}"
			>
			</sl-switch>
			${Label(param)}
		`;
	}

	function Color(param: ParameterColor) {
		const handler = (event: CustomEvent) => {
			const value = (event.target as HTMLInputElement).value;
			api.parameters?.updateParameter(param.id, { value });
		};

		return html`
			<sl-color-picker
				id="${param.id}"
				@sl-input="${handler}"
			></sl-color-picker>
			${Label(param)}
		`;
	}

	const parameters = signal(api.parameters?.parameters ?? []);

	const updateParameters = () => {
		parameters.value = api.parameters?.parameters ?? [];
	};

	ctx.subscribe(updateParameters);
	reader.eventManager.on('provider:parameters:add', updateParameters);
	reader.eventManager.on('provider:parameters:update', updateParameters);
	reader.eventManager.on('provider:parameters:move', updateParameters);
	reader.eventManager.on('provider:parameters:remove', updateParameters);
	reader.eventManager.on('provider:parameters:clear', updateParameters);

	const dynamicParameters = signal<Hole[]>([]);

	const getComponent = (param: Parameter): Hole | null => {
		switch (param.type) {
			case 'input-text':
				return InputText(param);
			case 'input-number':
				return InputNumber(param);
			case 'range':
				return Range(param);
			case 'select':
				return Select(param);
			case 'radio-group':
				return RadioGroup(param);
			case 'checkbox':
				return Checkbox(param);
			case 'switch':
				return Switch(param);
			case 'color':
				return Color(param);
			default:
				return null;
		}
	};

	effect(() => {
		dynamicParameters.value = parameters.value
			.filter((param) => !param.if || param.if(reader))
			.map(
				(param) => html`
					<div
						data-libre-reader-element="parameter"
						data-libre-reader-parameter-type="${param.type}"
					>
						${getComponent(param)} ${param.htmlHelpText ? HelpText(param) : ''}
					</div>
				`,
			)
			.filter(Boolean) as Hole[];
	});

	render(
		container,
		() => html`
			<sl-drawer
				id="parameters-drawer"
				label="Reader parameters"
			>
				<div data-libre-reader-element="parameters-layout">${dynamicParameters.value}</div>
			</sl-drawer>
		`,
	);
}
