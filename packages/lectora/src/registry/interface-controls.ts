import deepmerge from 'deepmerge';
import type { Reader } from '../reader.ts';

export type Control = {
	text?: string;
	icon?: string;
	meta?: Record<string, string>;
	runFn: () => void;
};

type ControlPosition = 'left' | 'center' | 'right';

type Controls = {
	left?: Control[];
	center?: Control[];
	right?: Control[];
};

export type InterfaceControlsRegistryOptions = {
	controls: Controls;
};

export class InterfaceControlsRegistry {
	#controls: Controls;

	get controls() {
		return this.#controls;
	}

	constructor(reader: Reader, options?: InterfaceControlsRegistryOptions) {
		this.#controls = deepmerge(
			{
				left: [],
				center: [
					{
						text: 'Previous',
						runFn: () => reader.prev(),
					},
					{
						text: 'Play/Pause',
						runFn: () => reader.togglePlay(),
					},
					{
						text: 'Next',
						runFn: () => reader.next(),
					},
				],
				right: [],
			},
			options?.controls ?? {},
		);
	}

	addControl({ control, position, at }: { control: Control; position: ControlPosition; at?: number }) {
		const start = at ?? this.#controls[position]?.length ?? 0;
		this.#controls[position]?.splice(start, 0, control);
	}

	removeControl({ position, at }: { position: ControlPosition; at: number }) {
		this.#controls[position]?.splice(at, 1);
	}
}

export function withInterfaceControls(options?: InterfaceControlsRegistryOptions) {
	return (reader: Reader) => {
		reader.registry.interfaceControls = new InterfaceControlsRegistry(reader, options);
	};
}
