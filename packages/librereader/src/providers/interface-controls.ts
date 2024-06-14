import type { ILibreReader } from '../index.ts';

export type InterfaceControlPosition = 'left' | 'center' | 'right';

type InterfaceControlCommon = {
	id: string;
	position: InterfaceControlPosition;
	metadata?: Record<string, string>;
	if?: (reader: ILibreReader) => boolean;
};

export type InterfaceControlButton = InterfaceControlCommon & {
	type: 'button';
	variant: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: ILibreReader) => void;
};

export type InterfaceControlToggle = InterfaceControlCommon & {
	type: 'toggle';
	variant: 'default' | 'outline';
	tooltip?: string;
	text?: string;
	icon?: string;
	onClick: (event: Event, reader: ILibreReader) => void;
};

export type InterfaceControl = InterfaceControlButton | InterfaceControlToggle;

export type InterfaceControlPositioningOptions = { newPosition?: InterfaceControlPosition };

export type InterfaceControlPositioning = {
	before: (beforeId: string, options?: InterfaceControlPositioningOptions) => void;
	after: (afterId: string, options?: InterfaceControlPositioningOptions) => void;
};

export interface IInterfaceControlsProvider {
	controls: InterfaceControl[];
	controlsLeft: InterfaceControl[];
	controlsCenter: InterfaceControl[];
	controlsRight: InterfaceControl[];
	getControl(id: string): InterfaceControl | undefined;
	addControl(control: InterfaceControl): { before: (beforeId: string) => void; after: (afterId: string) => void };
	removeControl(id: string): void;
	moveControl(id: string): InterfaceControlPositioning;
	clearControls(): void;
}

export function isInterfaceControlButton(control: InterfaceControl): control is InterfaceControlButton {
	return control.type === 'button';
}

export function isInterfaceControlToggle(control: InterfaceControl): control is InterfaceControlToggle {
	return control.type === 'toggle';
}

export function isInterfaceControl(control: InterfaceControl): control is InterfaceControl {
	return isInterfaceControlButton(control) || isInterfaceControlToggle(control);
}

export function assertIsInterfaceControl(control: InterfaceControl): asserts control is InterfaceControl {
	if (!isInterfaceControl(control)) {
		throw new Error('The provided control is not an interface control');
	}
}
