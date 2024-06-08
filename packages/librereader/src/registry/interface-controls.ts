import deepmerge from 'deepmerge';
import type { Reader } from '../reader.ts';

export type Control = {
	id: string;
	text?: string;
	icon?: string;
	meta?: Record<string, string>;
	runFn: (event: Event) => void;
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
		this.#controls = deepmerge<Controls>(
			{
				left: [],
				center: [
					{
						id: 'controlPrev',
						text: 'Previous',
						runFn: () => reader.prev(),
					},
					{
						id: 'controlPlayPause',
						text: 'Play/Pause',
						runFn: () => reader.togglePlay(),
					},
					{
						id: 'controlNext',
						text: 'Next',
						runFn: () => reader.next(),
					},
				],
				right: [
					{
						id: 'controlToggleRepeat',
						text: 'Toggle Repeat',
						runFn: () => reader.toggleRepeat(),
					},
				],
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
