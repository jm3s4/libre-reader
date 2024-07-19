import { DEFAULT_WPC, WPC_ID } from '../../src/constants.ts';
import type { SettingsEntry } from '../../src/settings.ts';

export function createMockWPC(value?: number): SettingsEntry {
	return { type: 'number', id: WPC_ID, label: 'Words Per Cycle', value: value ?? DEFAULT_WPC };
}
