import { signal } from '@preact/signals-core';
import deepmerge from 'deepmerge';
import type { LibreReader } from '../index.ts';

export type InterfaceActionPosition = 'left' | 'top' | 'right' | 'bottom';

type InterfaceActionCommon = {
	id: string;
	position: InterfaceActionPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

type InterfaceActionSides = InterfaceActionCommon & {
	position: 'left' | 'right';
	icon?: string;
};

type InterfaceActionTopBottom = InterfaceActionCommon & {
	position: 'top' | 'bottom';
	text?: string;
	icon?: string;
};

export type InterfaceActionButton = (InterfaceActionSides | InterfaceActionTopBottom) & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type InterfaceActionToggle = (InterfaceActionSides | InterfaceActionTopBottom) & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type InterfaceAction = InterfaceActionButton | InterfaceActionToggle;

export function isInterfaceActionButton(action: InterfaceAction): action is InterfaceActionButton {
	return action.type === 'button';
}

export function isInterfaceActionToggle(action: InterfaceAction): action is InterfaceActionToggle {
	return action.type === 'toggle';
}

export function isInterfaceAction(action: InterfaceAction): action is InterfaceAction {
	return isInterfaceActionButton(action) || isInterfaceActionToggle(action);
}

export function assertIsInterfaceAction(action: InterfaceAction): asserts action is InterfaceAction {
	if (!isInterfaceAction(action)) {
		throw new Error('The provided action is not an interface action');
	}
}

type HorizontalActionsAlignment = 'left' | 'center' | 'right';

type VerticalActionsAlignment = 'top' | 'center' | 'bottom';

export type InterfaceActionsProviderOptions = {
	leftActionsAlignment?: VerticalActionsAlignment;
	topActionsAlignment?: HorizontalActionsAlignment;
	rightActionsAlignment?: VerticalActionsAlignment;
	bottomActionsAlignment?: HorizontalActionsAlignment;
};

const defaults = (): InterfaceActionsProviderOptions => ({
	leftActionsAlignment: 'center',
	topActionsAlignment: 'center',
	rightActionsAlignment: 'center',
	bottomActionsAlignment: 'center',
});

export class InterfaceActionsProvider {
	#options = signal<InterfaceActionsProviderOptions>(defaults());
	#actions = signal<Map<string, InterfaceAction>>(new Map());

	constructor(_reader: LibreReader, options?: Partial<InterfaceActionsProviderOptions>) {
		this.#options.value = deepmerge(this.#options.value, options ?? {});
	}

	get options() {
		return this.#options.value;
	}

	get actions() {
		return Array.from(this.#actions.value.values());
	}

	get actionsLeft() {
		return this.actions.filter((action) => action.position === 'left');
	}

	get actionsTop() {
		return this.actions.filter((action) => action.position === 'top');
	}

	get actionsRight() {
		return this.actions.filter((action) => action.position === 'right');
	}

	get actionsBottom() {
		return this.actions.filter((action) => action.position === 'bottom');
	}

	updateOptions(options: Partial<InterfaceActionsProviderOptions>) {
		this.#options.value = deepmerge(this.#options.value, options);
	}

	getAction(id: string) {
		return this.#actions.value.get(id);
	}

	addAction(action: InterfaceAction) {
		if (this.#actions.value.has(action.id)) {
			throw new Error(
				`An action with the id "${action.id}" already exists. Please use a unique id for your action.`,
			);
		}

		this.#actions.value.set(action.id, action);
		this.#reassignMap();

		return {
			before: (beforeId: string) => {
				if (!this.#actions.value.has(beforeId)) {
					return;
				}

				this.#actions.value.delete(action.id);
				const actions = Array.from(this.#actions.value.entries());
				const idx = actions.findIndex(([actionId]) => actionId === beforeId);
				actions.splice(idx, 0, [action.id, action]);
				this.#actions.value = new Map(actions);
			},
			after: (afterId: string) => {
				if (!this.#actions.value.has(afterId)) {
					return;
				}

				this.#actions.value.delete(action.id);
				const actions = Array.from(this.#actions.value.entries());
				const idx = actions.findIndex(([actionId]) => actionId === afterId);
				actions.splice(idx + 1, 0, [action.id, action]);
				this.#actions.value = new Map(actions);
			},
		};
	}

	removeAction(id: string) {
		this.#actions.value.delete(id);
		this.#reassignMap();
	}

	moveAction(id: string) {
		const action = this.#actions.value.get(id);
		if (!action) {
			throw new Error(`Cannot find action with id "${id}".`);
		}

		return {
			before: (beforeId: string, options: { newPosition?: InterfaceActionPosition } = {}) => {
				this.removeAction(id);
				this.addAction({ ...action, position: options?.newPosition ?? action.position }).before(beforeId);
			},
			after: (afterId: string, options: { newPosition?: InterfaceActionPosition } = {}) => {
				this.removeAction(id);
				this.addAction({ ...action, position: options?.newPosition ?? action.position }).after(afterId);
			},
		};
	}

	clearActions() {
		this.#actions.value.clear();
		this.#reassignMap();
	}

	#reassignMap() {
		this.#actions.value = new Map([...this.#actions.value.entries()]);
	}
}

export function provideInterfaceActions(options?: Partial<InterfaceActionsProviderOptions>) {
	return (reader: LibreReader) => {
		reader.providers.interfaceActions = new InterfaceActionsProvider(reader, options);
	};
}
