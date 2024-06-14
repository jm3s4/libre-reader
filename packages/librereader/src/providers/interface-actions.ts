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

export type InterfaceActionsHorizontalAlignment = 'left' | 'center' | 'right';

export type InterfaceActionsVerticalAlignment = 'top' | 'center' | 'bottom';

export type InterfaceActionsProviderOptions = {
	leftActionsAlignment?: InterfaceActionsVerticalAlignment;
	topActionsAlignment?: InterfaceActionsHorizontalAlignment;
	rightActionsAlignment?: InterfaceActionsVerticalAlignment;
	bottomActionsAlignment?: InterfaceActionsHorizontalAlignment;
};

export type InterfaceActionPositioningOptions = { newPosition?: InterfaceActionPosition };

type InterfaceActionPositioning = {
	before: (beforeId: string, options?: InterfaceActionPositioningOptions) => void;
	after: (afterId: string, options?: InterfaceActionPositioningOptions) => void;
};

export interface InterfaceActionsProvider {
	options: InterfaceActionsProviderOptions;
	actions: InterfaceAction[];
	actionsLeft: InterfaceAction[];
	actionsTop: InterfaceAction[];
	actionsRight: InterfaceAction[];
	actionsBottom: InterfaceAction[];
	updateOptions(options: Partial<InterfaceActionsProviderOptions>): void;
	getAction(id: string): InterfaceAction | undefined;
	addAction(action: InterfaceAction): { before: (beforeId: string) => void; after: (afterId: string) => void };
	removeAction(id: string): void;
	moveAction(id: string): InterfaceActionPositioning;
	clearActions(): void;
}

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
