import type { LibreReaderEnhancer } from '../enhancer.ts';
import type { LibreReader } from '../index.ts';

export type DisplayActionPosition = 'left' | 'top' | 'right' | 'bottom';

type DisplayActionCommon = {
	id: string;
	position: DisplayActionPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

type DisplayActionLeftRight = DisplayActionCommon & {
	position: 'left' | 'right';
	icon?: string;
};

type DisplayActionTopBottom = DisplayActionCommon & {
	position: 'top' | 'bottom';
	text?: string;
	icon?: string;
};

export type DisplayActionButton = (DisplayActionLeftRight | DisplayActionTopBottom) & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type DisplayActionToggle = (DisplayActionLeftRight | DisplayActionTopBottom) & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type DisplayAction = DisplayActionButton | DisplayActionToggle;

export type DisplayActionsHorizontalAlignment = 'left' | 'center' | 'right';

export type DisplayActionsVerticalAlignment = 'top' | 'center' | 'bottom';

export type DisplayActionPositioningOptions = { newPosition?: DisplayActionPosition };

export type DisplayActionPositioning = {
	before: (beforeId: string, options?: DisplayActionPositioningOptions) => void;
	after: (afterId: string, options?: DisplayActionPositioningOptions) => void;
};

export function isActionButton(action: DisplayAction): action is DisplayActionButton {
	return action.type === 'button';
}

export function isActionToggle(action: DisplayAction): action is DisplayActionToggle {
	return action.type === 'toggle';
}

export function isAction(action: DisplayAction): action is DisplayAction {
	return isActionButton(action) || isActionToggle(action);
}

export function assertIsAction(action: DisplayAction): asserts action is DisplayAction {
	if (!isAction(action)) {
		throw new Error('The provided value is not a valid action');
	}
}

export type DisplayActionsEnhancerOptions = {
	leftActionsAlignment?: DisplayActionsVerticalAlignment;
	topActionsAlignment?: DisplayActionsHorizontalAlignment;
	rightActionsAlignment?: DisplayActionsVerticalAlignment;
	bottomActionsAlignment?: DisplayActionsHorizontalAlignment;
};

const defaults = (): DisplayActionsEnhancerOptions => ({
	leftActionsAlignment: 'center',
	topActionsAlignment: 'center',
	rightActionsAlignment: 'center',
	bottomActionsAlignment: 'center',
});

export class DisplayActionsEnhancer {
	#options: DisplayActionsEnhancerOptions = defaults();
	#actions: Map<string, DisplayAction> = new Map();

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

	updateOptions(options: Partial<DisplayActionsEnhancerOptions>) {
		this.#options = {
			...this.#options,
			...(options ?? {}),
		};
	}

	getAction(id: string) {
		return this.#actions.get(id);
	}

	addAction(action: DisplayAction) {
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
			before: (beforeId: string, options: { newPosition?: DisplayActionPosition } = {}) => {
				this.removeAction(id);
				this.addAction({ ...action, position: options?.newPosition ?? action.position }).before(beforeId);
			},
			after: (afterId: string, options: { newPosition?: DisplayActionPosition } = {}) => {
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

export const withDisplayActions = (): LibreReaderEnhancer => {
	return (reader) => {
		reader.api.displayActions = new DisplayActionsEnhancer();
	};
};
