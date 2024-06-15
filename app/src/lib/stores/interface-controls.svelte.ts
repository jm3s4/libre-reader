import type { InterfaceControl, InterfaceControlPosition, InterfaceControlsProvider, LibreReader } from 'librereader';

export class InterfaceControlsProviderStore implements InterfaceControlsProvider {
	#controls = $state<Map<string, InterfaceControl>>(new Map());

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
		this.#reassignMap();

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
		this.#reassignMap();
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

	clearControls() {
		this.#controls.clear();
		this.#reassignMap();
	}

	#reassignMap() {
		this.#controls = new Map([...this.#controls.entries()]);
	}
}

export function provideInterfaceControls() {
	return (reader: LibreReader) => {
		reader.providers.interfaceControls = new InterfaceControlsProviderStore();
	};
}
