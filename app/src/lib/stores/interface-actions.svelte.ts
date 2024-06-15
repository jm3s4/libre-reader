import { defu } from 'defu';
import type {
	InterfaceAction,
	InterfaceActionPosition,
	InterfaceActionsProvider,
	InterfaceActionsProviderOptions,
	LibreReader,
} from 'librereader';

const defaults = (): InterfaceActionsProviderOptions => ({
	leftActionsAlignment: 'center',
	topActionsAlignment: 'center',
	rightActionsAlignment: 'center',
	bottomActionsAlignment: 'center',
});

export class InterfaceActionsProviderStore implements InterfaceActionsProvider {
	#options = $state<InterfaceActionsProviderOptions>(defaults());
	#actions = $state<Map<string, InterfaceAction>>(new Map());

	constructor(_reader: LibreReader, options?: Partial<InterfaceActionsProviderOptions>) {
		this.#options = defu(options ?? {}, this.#options);
	}

	get options() {
		return this.#options;
	}

	get actions() {
		return Array.from(this.#actions.values());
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
		this.#options = defu(options, this.#options);
	}

	getAction(id: string) {
		return this.#actions.get(id);
	}

	addAction(action: InterfaceAction) {
		if (this.#actions.has(action.id)) {
			throw new Error(
				`An action with the id "${action.id}" already exists. Please use a unique id for your action.`,
			);
		}

		this.#actions.set(action.id, action);
		this.#reassignMap();

		return {
			before: (beforeId: string) => {
				if (!this.#actions.has(beforeId)) {
					return;
				}

				this.#actions.delete(action.id);
				const actions = Array.from(this.#actions.entries());
				const idx = actions.findIndex(([actionId]) => actionId === beforeId);
				actions.splice(idx, 0, [action.id, action]);
				this.#actions = new Map(actions);
			},
			after: (afterId: string) => {
				if (!this.#actions.has(afterId)) {
					return;
				}

				this.#actions.delete(action.id);
				const actions = Array.from(this.#actions.entries());
				const idx = actions.findIndex(([actionId]) => actionId === afterId);
				actions.splice(idx + 1, 0, [action.id, action]);
				this.#actions = new Map(actions);
			},
		};
	}

	removeAction(id: string) {
		this.#actions.delete(id);
		this.#reassignMap();
	}

	moveAction(id: string) {
		const action = this.#actions.get(id);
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
		this.#actions.clear();
		this.#reassignMap();
	}

	#reassignMap() {
		this.#actions = new Map([...this.#actions.entries()]);
	}
}

export function provideInterfaceActions(options?: Partial<InterfaceActionsProviderOptions>) {
	return (reader: LibreReader) => {
		reader.providers.interfaceActions = new InterfaceActionsProviderStore(reader, options);
	};
}
