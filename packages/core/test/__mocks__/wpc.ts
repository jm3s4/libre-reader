import { DEFAULT_WPC, WPC_ID } from '../../src/constants.ts';
import type { SettingsEntry } from '../../src/settings.ts';

export function createMockWPC(): SettingsEntry {
	return { type: 'number', id: WPC_ID, label: 'Words Per Cycle', value: DEFAULT_WPC };
}
