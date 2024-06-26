import type { LibreReaderEnhancer } from '../enhancer.ts';
import type { LibreReader } from '../index.ts';
import { insertAfter, insertBefore } from '../internals/map.ts';

export type ControlPosition = 'left' | 'center' | 'right';

type ControlCommon = {
	id: string;
	position: ControlPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

export type ControlButton = ControlCommon & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type ControlToggle = ControlCommon & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type Control = ControlButton | ControlToggle;

export type ControlPositioningOptions = { newPosition?: ControlPosition };

export type ControlPositioning = {
	before: (beforeId: string, options?: ControlPositioningOptions) => void;
	after: (afterId: string, options?: ControlPositioningOptions) => void;
};

export function isControlButton(control: Control): control is ControlButton {
	return control.type === 'button';
}

export function isControlToggle(control: Control): control is ControlToggle {
	return control.type === 'toggle';
}

export function isControl(control: Control): control is Control {
	return isControlButton(control) || isControlToggle(control);
}

export function assertIsControl(control: Control): asserts control is Control {
	if (!isControl(control)) {
		throw new Error('The provided value is not a valid control');
	}
}

export class ControlsEnhancer {
	#reader: LibreReader;
	#controls: Map<string, Control> = new Map();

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

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	getControl(id: string) {
		return this.#controls.get(id);
	}

	addControl(control: Control) {
		if (this.#controls.has(control.id)) {
			throw new Error(
				`A control with the id "${control.id}" already exists. Please use a unique id for your control.`,
			);
		}

		this.#controls.set(control.id, control);
		this.#reassignMap();

		this.#reader.eventManager.emit('enhancer:controls:add', control);

		return {
			before: (beforeKey: string) => {
				this.#controls = insertBefore(this.#controls, {
					beforeKey,
					entryKey: control.id,
					entry: control,
				});
			},
			after: (afterId: string) => {
				this.#controls = insertAfter(this.#controls, {
					afterKey: afterId,
					entryKey: control.id,
					entry: control,
				});
			},
		};
	}

	updateControl(id: string, control: Partial<Omit<Control, 'id'>>) {
		const controlToUpdate = this.#controls.get(id);
		if (!controlToUpdate) {
			return;
		}

		this.#controls.set(id, { ...controlToUpdate, ...control } as Control);
		this.#reassignMap();

		this.#reader.eventManager.emit('enhancer:controls:update', control);
	}

	removeControl(id: string) {
		this.#controls.delete(id);
		this.#reassignMap();

		this.#reader.eventManager.emit('enhancer:controls:remove', id);
	}

	moveControl(id: string) {
		const control = this.#controls.get(id);
		if (!control) {
			throw new Error(`Cannot find control with id "${id}".`);
		}

		this.#reader.eventManager.emit('enhancer:controls:move', control);

		return {
			before: (beforeId: string, options: { newPosition?: ControlPosition } = {}) => {
				this.removeControl(id);
				this.addControl({ ...control, position: options?.newPosition ?? control.position }).before(beforeId);
			},
			after: (afterId: string, options: { newPosition?: ControlPosition } = {}) => {
				this.removeControl(id);
				this.addControl({ ...control, position: options?.newPosition ?? control.position }).after(afterId);
			},
		};
	}

	clearControls() {
		this.#controls.clear();
		this.#reassignMap();

		this.#reader.eventManager.emit('enhancer:controls:clear');
	}

	#reassignMap() {
		this.#controls = new Map([...this.#controls.entries()]);
	}
}

export const withControls = (): LibreReaderEnhancer => {
	return (reader) => {
		reader.api.controls = new ControlsEnhancer(reader);
	};
};
