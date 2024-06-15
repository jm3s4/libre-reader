import type { LibreReader } from '../index.ts';

export type ActionPosition = 'left' | 'top' | 'right' | 'bottom';

type ActionCommon = {
	id: string;
	position: ActionPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

type ActionLeftRight = ActionCommon & {
	position: 'left' | 'right';
	icon?: string;
};

type ActionTopBottom = ActionCommon & {
	position: 'top' | 'bottom';
	text?: string;
	icon?: string;
};

export type ActionButton = (ActionLeftRight | ActionTopBottom) & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type ActionToggle = (ActionLeftRight | ActionTopBottom) & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type Action = ActionButton | ActionToggle;

export type ActionsHorizontalAlignment = 'left' | 'center' | 'right';

export type ActionsVerticalAlignment = 'top' | 'center' | 'bottom';

export type ProviderActionsOptions = {
	leftActionsAlignment?: ActionsVerticalAlignment;
	topActionsAlignment?: ActionsHorizontalAlignment;
	rightActionsAlignment?: ActionsVerticalAlignment;
	bottomActionsAlignment?: ActionsHorizontalAlignment;
};

export type ActionPositioningOptions = { newPosition?: ActionPosition };

type ActionPositioning = {
	before: (beforeId: string, options?: ActionPositioningOptions) => void;
	after: (afterId: string, options?: ActionPositioningOptions) => void;
};

export interface ProviderActions {
	options: ProviderActionsOptions;
	actions: Action[];
	actionsLeft: Action[];
	actionsTop: Action[];
	actionsRight: Action[];
	actionsBottom: Action[];
	updateOptions(options: Partial<ProviderActionsOptions>): void;
	getAction(id: string): Action | undefined;
	addAction(action: Action): { before: (beforeId: string) => void; after: (afterId: string) => void };
	removeAction(id: string): void;
	moveAction(id: string): ActionPositioning;
	clearActions(): void;
}

export function isActionButton(action: Action): action is ActionButton {
	return action.type === 'button';
}

export function isActionToggle(action: Action): action is ActionToggle {
	return action.type === 'toggle';
}

export function isAction(action: Action): action is Action {
	return isActionButton(action) || isActionToggle(action);
}

export function assertIsAction(action: Action): asserts action is Action {
	if (!isAction(action)) {
		throw new Error('The provided action is not an interface action');
	}
}
