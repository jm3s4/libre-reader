import type { Control, LibreReader } from '@libre-reader/core';
import { html, render, signal } from 'uhtml/preactive';

import 'iconify-icon';

export function mountControls(reader: LibreReader, container: HTMLElement) {
	const { ctx, api } = reader;

	const controlsLeft = signal<Control[]>([]);
	const controlsCenter = signal<Control[]>([]);
	const controlsRight = signal<Control[]>([]);

	const updateControls = () => {
		controlsLeft.value = api.controls?.controlsLeft ?? [];
		controlsCenter.value = api.controls?.controlsCenter ?? [];
		controlsRight.value = api.controls?.controlsRight ?? [];
	};

	ctx.subscribe(updateControls);
	reader.eventManager.on('provider:controls:add', updateControls);
	reader.eventManager.on('provider:controls:update', updateControls);
	reader.eventManager.on('provider:controls:move', updateControls);
	reader.eventManager.on('provider:controls:remove', updateControls);
	reader.eventManager.on('provider:controls:clear', updateControls);

	render(
		container,
		() => html`
			<div data-libre-reader-element="controls-layout">
				<div data-libre-reader-element="controls-group">${renderControls(reader, controlsLeft.value)}</div>
				<div data-libre-reader-element="controls-group">${renderControls(reader, controlsCenter.value)}</div>
				<div data-libre-reader-element="controls-group">${renderControls(reader, controlsRight.value)}</div>
			</div>
		`,
	);
}

function renderControls(reader: LibreReader, controls: Control[]) {
	return controls
		.filter((control) => (control.if ? control.if(reader) : true))
		.map((control) => Button(control, (event) => control.onClick(event, reader)));
}

const Button = (control: Control, handler: (event: MouseEvent) => void) => html`
	<button
		data-libre-reader-element="control"
		id="${control.id}"
		title="${control.hint}"
		@click=${handler}
	>
		${
			control.icon
				? html`
					<iconify-icon
						data-libre-reader-element="control-icon"
						icon="${control.icon}"
					></iconify-icon>
				`
				: ''
		}
		${control.text ?? ''}
	</button>
`;
