import { signal } from '@preact/signals-core';
import deepmerge from 'deepmerge';
import type { LibreReader } from '../index.ts';

export type InterfaceControlPosition = 'left' | 'center' | 'right';

type InterfaceControlCommon = {
	id: string;
	position: InterfaceControlPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

export type InterfaceControlButton = InterfaceControlCommon & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type InterfaceControlToggle = InterfaceControlCommon & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type InterfaceControl = InterfaceControlButton | InterfaceControlToggle;

export function isInterfaceControlButton(control: InterfaceControl): control is InterfaceControlButton {
	return control.type === 'button';
}

export function isInterfaceControlToggle(control: InterfaceControl): control is InterfaceControlToggle {
	return control.type === 'toggle';
}

export function isInterfaceControl(control: InterfaceControl): control is InterfaceControl {
	return isInterfaceControlButton(control) || isInterfaceControlToggle(control);
}

export function assertIsInterfaceControl(control: InterfaceControl): asserts control is InterfaceControl {
	if (!isInterfaceControl(control)) {
		throw new Error('The provided control is not an interface control');
	}
}

const DEFAULT_INTERFACE_CONTROLS: InterfaceControl[] = [
	// left

	// center
	{
		id: 'button-go-to-start',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'Start',
		tooltip: 'Go to the start of the text',
		onClick: (_, reader: LibreReader) => reader.goToStart(),
	},
	{
		id: 'button-prev',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-back',
		tooltip: 'Go to the previous word',
		onClick: (_, reader: LibreReader) => reader.goBack(),
	},
	{
		if: (reader: LibreReader) => reader.isPlaying,
		id: 'button-pause',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:pause',
		tooltip: 'Pause',
		onClick: (_, reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.isPlaying,
		id: 'button-play',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:play',
		tooltip: 'Play',
		onClick: (_, reader: LibreReader) => reader.play(),
	},
	{
		id: 'button-next',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-forward',
		tooltip: 'Go to the next word',
		onClick: (_, reader: LibreReader) => reader.goForward(),
	},
	{
		id: 'button-go-to-end',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'End',
		tooltip: 'Go to the end of the text',
		onClick: (_, reader: LibreReader) => reader.goToEnd(),
	},

	// right
	{
		id: 'toggle-repeat',
		type: 'toggle',
		variant: 'default',
		position: 'right',
		icon: 'carbon:repeat',
		tooltip: 'Toggle repeating the text',
		onClick: (_, reader: LibreReader) => reader.toggleRepeat(),
	},
];

export type InterfaceControlsProviderOptions = {
	isDefaultControlsEnabled?: boolean;
};

const defaults = (): InterfaceControlsProviderOptions => ({
	isDefaultControlsEnabled: true,
});

export class InterfaceControlsProvider {
	#options = signal<InterfaceControlsProviderOptions>(defaults());
	#controls = signal<Map<string, InterfaceControl>>(new Map());

	get options() {
		return this.#options.value;
	}

	get controls() {
		return Array.from(this.#controls.value.values());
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
		this.#options.value = deepmerge(this.#options.value, options ?? {});

		if (this.#options.value?.isDefaultControlsEnabled) {
			this.#autoloadControls();
		}
	}

	updateOptions(options: Partial<InterfaceControlsProviderOptions>) {
		this.#options.value = deepmerge(this.#options.value, options);
	}

	getControl(id: string) {
		return this.#controls.value.get(id);
	}

	addControl(control: InterfaceControl) {
		if (this.#controls.value.has(control.id)) {
			throw new Error(
				`A control with the id "${control.id}" already exists. Please use a unique id for your control.`,
			);
		}

		this.#controls.value.set(control.id, control);
		this.#reassignMap();

		return {
			before: (beforeId: string) => {
				if (!this.#controls.value.has(beforeId)) {
					return;
				}

				this.#controls.value.delete(control.id);
				const controls = Array.from(this.#controls.value.entries());
				const idx = controls.findIndex(([controlId]) => controlId === beforeId);
				controls.splice(idx, 0, [control.id, control]);
				this.#controls.value = new Map(controls);
			},
			after: (afterId: string) => {
				if (!this.#controls.value.has(afterId)) {
					return;
				}

				this.#controls.value.delete(control.id);
				const controls = Array.from(this.#controls.value.entries());
				const idx = controls.findIndex(([controlId]) => controlId === afterId);
				controls.splice(idx + 1, 0, [control.id, control]);
				this.#controls.value = new Map(controls);
			},
		};
	}

	removeControl(id: string) {
		this.#controls.value.delete(id);
		this.#reassignMap();
	}

	moveControl(id: string) {
		const control = this.#controls.value.get(id);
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

	clearControls() {
		this.#controls.value.clear();
		this.#reassignMap();
	}

	#autoloadControls() {
		for (const control of DEFAULT_INTERFACE_CONTROLS) {
			this.addControl(control);
		}
	}

	#reassignMap() {
		this.#controls.value = new Map([...this.#controls.value.entries()]);
	}
}

export function provideInterfaceControls(options?: InterfaceControlsProviderOptions) {
	return (reader: LibreReader) => {
		reader.providers.interfaceControls = new InterfaceControlsProvider(reader, options);
	};
}
