import type { LibreReaderContextState } from './context.ts';
import type { ILibreReaderHooks } from './hooks.ts';
import { insertAfter, insertBefore } from './internals/map.ts';

export interface ILibreReaderControls {
	getAll(): Control[];
	get(id: string): Control | undefined;
	add(control: Control): ControlPositioning;
	update(id: string, partialControl: Partial<Omit<Control, 'id'>>): void;
	move(id: string): ControlPositioning;
	remove(id: string): void;
	clear(): void;
}

export interface ILibreReaderControlsDependencies {
	hooks: ILibreReaderHooks;
}

export type ControlPosition = 'left' | 'center' | 'right';

type ControlCommon = {
	id: string;
	position: ControlPosition;
	metadata?: Record<string, string>;
	if?: (contextState: LibreReaderContextState) => boolean;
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

class LibreReaderControlsFactory implements ILibreReaderControls {
	#dependencies: ILibreReaderControlsDependencies;
	#controls: Map<string, Control> = new Map();

	constructor(dependencies: ILibreReaderControlsDependencies) {
		this.#dependencies = dependencies;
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

		this.#dependencies.hooks.emit('controls:add', control);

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

		this.#dependencies.hooks.emit('controls:update', control);
	}

	move(id: string) {
		const control = this.#controls.get(id);
		if (!control) {
			throw new Error(`Cannot find control with id "${id}".`);
		}

		this.#dependencies.hooks.emit('controls:move', control);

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

		this.#dependencies.hooks.emit('controls:remove', id);
	}

	clear() {
		this.#controls.clear();

		this.#dependencies.hooks.emit('controls:clear');
	}
}

export function createControlsFactory(dependencies: ILibreReaderControlsDependencies) {
	return () => {
		return new LibreReaderControlsFactory(dependencies);
	};
}
