import deepmerge from 'deepmerge';
import type { LibreReader } from '../reader.ts';

export type InterfaceControlPosition = 'left' | 'center' | 'right';

export type InterfaceControl = {
	id: string;
	type: 'button' | 'toggle';
	position: InterfaceControlPosition;
	text?: string;
	icon?: string;
	meta?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
	onClick: (reader: LibreReader, event: Event) => void;
};

export type InterfaceControlsProviderOptions = {
	isDefaultControlsEnabled?: boolean;
};

const defaults = (): InterfaceControlsProviderOptions => ({
	isDefaultControlsEnabled: false,
});

const DEFAULT_INTERFACE_CONTROLS: InterfaceControl[] = [
	// left
	{
		id: 'button-go-to-start',
		type: 'button',
		position: 'left',
		text: '<',
		onClick: (reader: LibreReader) => reader.goToStart(),
	},
	{
		id: 'button-go-to-end',
		type: 'button',
		position: 'left',
		text: '>',
		onClick: (reader: LibreReader) => reader.goToEnd(),
	},

	// center
	{
		id: 'button-prev',
		type: 'button',
		position: 'center',
		text: 'Previous',
		onClick: (reader: LibreReader) => reader.prev(),
	},
	{
		if: (reader: LibreReader) => reader.isPlaying,
		id: 'button-pause',
		type: 'button',
		position: 'center',
		text: 'Pause',
		onClick: (reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.isPlaying,
		id: 'button-play',
		type: 'button',
		position: 'center',
		text: 'Play',
		onClick: (reader: LibreReader) => reader.play(),
	},
	{
		id: 'button-next',
		type: 'button',
		position: 'center',
		text: 'Next',
		onClick: (reader: LibreReader) => reader.next(),
	},

	// right
	{
		id: 'toggle-repeat',
		type: 'toggle',
		position: 'right',
		text: 'Toggle Repeat',
		onClick: (reader: LibreReader) => reader.toggleRepeat(),
	},
];

export class InterfaceControlsProvider {
	#options: InterfaceControlsProviderOptions;
	#controls: Map<string, InterfaceControl> = new Map();

	get controls() {
		return Array.from(this.#controls.values());
	}

	get controlsLeft() {
		return this.controls.filter((control) => control.position === 'left');
	}

	get controlsCenter() {
		return this.controls.filter((control) => control.position === 'center');
	}

	get controlsRight() {
		return this.controls.filter((control) => control.position === 'right');
	}

	constructor(_reader: LibreReader, options?: Partial<InterfaceControlsProviderOptions>) {
		this.#options = deepmerge(defaults(), options ?? {});

		if (this.#options.isDefaultControlsEnabled) {
			this.#autoloadControls();
		}
	}

	getControl(id: string) {
		return this.#controls.get(id);
	}

	addControl(control: InterfaceControl) {
		if (this.#controls.has(control.id)) {
			throw new Error(
				`A control with the id "${control.id}" already exists. Please use a unique id for your control.`,
			);
		}

		this.#controls.set(control.id, control);

		return {
			before: (beforeId: string) => {
				if (!this.#controls.has(beforeId)) {
					return;
				}

				this.#controls.delete(control.id);
				const controls = Array.from(this.#controls.entries());
				const idx = controls.findIndex(([controlId]) => controlId === beforeId);
				controls.splice(idx, 0, [control.id, control]);
				this.#controls = new Map(controls);
			},
			after: (afterId: string) => {
				if (!this.#controls.has(afterId)) {
					return;
				}

				this.#controls.delete(control.id);
				const controls = Array.from(this.#controls.entries());
				const idx = controls.findIndex(([controlId]) => controlId === afterId);
				controls.splice(idx + 1, 0, [control.id, control]);
				this.#controls = new Map(controls);
			},
		};
	}

	removeControl(id: string) {
		this.#controls.delete(id);
	}

	moveControl(id: string) {
		const control = this.#controls.get(id);
		if (!control) {
			throw new Error(`Cannot find control with id "${id}".`);
		}

		return {
			before: (beforeId: string, options: { newPosition?: InterfaceControlPosition } = {}) => {
				this.removeControl(id);
				this.addControl({ ...control, position: options?.newPosition ?? control.position }).before(beforeId);
			},
			after: (afterId: string, options: { newPosition?: InterfaceControlPosition } = {}) => {
				this.removeControl(id);
				this.addControl({ ...control, position: options?.newPosition ?? control.position }).after(afterId);
			},
		};
	}

	#autoloadControls() {
		for (const control of DEFAULT_INTERFACE_CONTROLS) {
			this.addControl(control);
		}
	}
}

export function provideInterfaceControls(options?: InterfaceControlsProviderOptions) {
	return (reader: LibreReader) => {
		reader.providers.interfaceControls = new InterfaceControlsProvider(reader, options);
	};
}
