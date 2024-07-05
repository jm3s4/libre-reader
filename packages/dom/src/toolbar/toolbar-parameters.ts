import {
	type LibreReader,
	type Parameter,
	type ParameterColor,
	type ParameterNumber,
	type ParameterRadioGroup,
	type ParameterRange,
	type ParameterSelect,
	type ParameterText,
	isParameterCheckbox,
	isParameterColor,
	isParameterInputNumber,
	isParameterInputText,
	isParameterRadioGroup,
	isParameterRange,
	isParameterSelect,
	isParameterSwitch,
} from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { type Hole, effect, html, signal } from 'uhtml/preactive';

export function renderParametersDrawer(reader: LibreReader) {
	const { ctx, api } = reader;

	function Label(param: Parameter) {
		return html`
			<label for="${param.id}">
				${param.label}
				${
					param.htmlLabelHint
						? html`
							<sl-tooltip>
								<div
									slot="content"
									.innerHTML=${DOMPurify.sanitize(param.htmlLabelHint)}
								></div>
								<iconify-icon icon="carbon:help"></iconify-icon>
							</sl-tooltip>
						`
						: ''
				}
			</label>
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
			const value = (event.target as HTMLInputElement).valueAsNumber;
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
				value="${param.value}"
				checked="${param.value}"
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
				value="${param.value}"
				checked="${param.value}"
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

	let holes: Hole[] = [];

	effect(() => {
		holes = parameters.value
			.map((param) => {
				let hole: Hole | null = null;

				if (isParameterInputText(param)) {
					hole = InputText(param);
				} else if (isParameterInputNumber(param)) {
					hole = InputNumber(param);
				} else if (isParameterRange(param)) {
					hole = Range(param);
				} else if (isParameterSelect(param)) {
					hole = Select(param);
				} else if (isParameterRadioGroup(param)) {
					hole = RadioGroup(param);
				} else if (isParameterCheckbox(param)) {
					hole = Checkbox(param);
				} else if (isParameterSwitch(param)) {
					hole = Switch(param);
				} else if (isParameterColor(param)) {
					hole = Color(param);
				}

				return html`
					<div
						data-libre-reader-element="parameter"
						data-libre-reader-parameter-type="${param.type}"
					>
						${hole}
					</div>
				`;
			})
			.filter(Boolean) as Hole[];
	});

	return html`
		<sl-drawer
			id="parameters-drawer"
			label="Reader parameters"
		>
			<div data-libre-reader-element="parameters">${holes}</div>
		</sl-drawer>
	`;
}
