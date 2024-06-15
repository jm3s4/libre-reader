import type { LibreReader } from '../index.ts';

export type ControlPosition = 'left' | 'center' | 'right';

type ControlCommon = {
	id: string;
	position: ControlPosition;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
};

export type ControlButton = ControlCommon & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type ControlToggle = ControlCommon & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: LibreReader) => void;
};

export type Control = ControlButton | ControlToggle;

export type ControlPositioningOptions = { newPosition?: ControlPosition };

export type ControlPositioning = {
	before: (beforeId: string, options?: ControlPositioningOptions) => void;
	after: (afterId: string, options?: ControlPositioningOptions) => void;
};

export interface ProviderControls {
	controls: Control[];
	controlsLeft: Control[];
	controlsCenter: Control[];
	controlsRight: Control[];
	getControl(id: string): Control | undefined;
	addControl(control: Control): { before: (beforeId: string) => void; after: (afterId: string) => void };
	removeControl(id: string): void;
	moveControl(id: string): ControlPositioning;
	clearControls(): void;
}

export function isControlButton(control: Control): control is ControlButton {
	return control.type === 'button';
}

export function isControlToggle(control: Control): control is ControlToggle {
	return control.type === 'toggle';
}

export function isControl(control: Control): control is Control {
	return isControlButton(control) || isControlToggle(control);
}

export function assertIsControl(control: Control): asserts control is Control {
	if (!isControl(control)) {
		throw new Error('The provided control is not an interface control');
	}
}
