import { getContext } from '../context-manager.ts';
import { insertAfter, insertBefore } from '../internals/map.ts';
import type { LibreReader } from '../reader.ts';

export type ControlPosition = 'left' | 'center' | 'right';

type ControlCommon = {
	id: string;
	position: ControlPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

export type ControlButton = ControlCommon & {
	type: 'button';
	hint?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event) => void;
};

export type Control = ControlButton;

export type ControlPositioningOptions = { newPosition?: ControlPosition };

export type ControlPositioning = {
	before: (beforeId: string, options?: ControlPositioningOptions) => void;
	after: (afterId: string, options?: ControlPositioningOptions) => void;
};

export class LibreReaderControlsProvider {
	#reader: LibreReader;
	#controls: Map<string, Control> = new Map();

	constructor() {
		this.#reader = getContext('reader');
	}

	getAll() {
		return Array.from(this.#controls.values());
	}

	get(id: string) {
		return this.#controls.get(id);
	}

	add(control: Control) {
		if (this.#controls.has(control.id)) {
			throw new Error(
				`A control with the id "${control.id}" already exists. Please use a unique id for your control.`,
			);
		}

		this.#controls.set(control.id, control);

		this.#reader.events.emit('controls:add', control);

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

	update(id: string, partialControl: Partial<Omit<Control, 'id'>>) {
		const controlToUpdate = this.#controls.get(id);
		if (!controlToUpdate) {
			return;
		}

		const control = { ...controlToUpdate, ...partialControl } as Control;

		this.#controls.set(id, control);

		this.#reader.events.emit('controls:update', control);
	}

	move(id: string) {
		const control = this.#controls.get(id);
		if (!control) {
			throw new Error(`Cannot find control with id "${id}".`);
		}

		this.#reader.events.emit('controls:move', control);

		return {
			before: (beforeId: string, options: { newPosition?: ControlPosition } = {}) => {
				this.remove(id);
				this.add({ ...control, position: options?.newPosition ?? control.position }).before(beforeId);
			},
			after: (afterId: string, options: { newPosition?: ControlPosition } = {}) => {
				this.remove(id);
				this.add({ ...control, position: options?.newPosition ?? control.position }).after(afterId);
			},
		};
	}

	remove(id: string) {
		this.#controls.delete(id);

		this.#reader.events.emit('controls:remove', id);
	}

	clear() {
		this.#controls.clear();

		this.#reader.events.emit('controls:clear');
	}
}
