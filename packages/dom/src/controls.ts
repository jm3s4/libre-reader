import type { Control, LibreReader } from '@libre-reader/core';
import { html, render, signal } from 'uhtml/preactive';

import 'iconify-icon';

export function withControls() {
	return (reader: LibreReader, container: Element): void => {
		const controlsContainer = document.createElement('div');
		controlsContainer.setAttribute('data-libre-reader-element', 'controls');
		container.append(controlsContainer);
		mountControls(reader, controlsContainer);
	};
}

function mountControls(reader: LibreReader, container: HTMLElement): void {
	const {
		context,
		events,
		providers: { controls },
	} = reader;

	const controlsLeft = signal<Control[]>([]);
	const controlsCenter = signal<Control[]>([]);
	const controlsRight = signal<Control[]>([]);

	const updateControls = () => {
		controlsLeft.value = controls.getAll()?.filter((control) => control.position === 'left') ?? [];
		controlsCenter.value = controls.getAll()?.filter((control) => control.position === 'center') ?? [];
		controlsRight.value = controls.getAll()?.filter((control) => control.position === 'right') ?? [];
	};

	context.subscribe(updateControls);
	events.on('controls:add', updateControls);
	events.on('controls:update', updateControls);
	events.on('controls:move', updateControls);
	events.on('controls:remove', updateControls);
	events.on('controls:clear', updateControls);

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
		.map((control) => Button(control, (event) => control.onClick(event)));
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
