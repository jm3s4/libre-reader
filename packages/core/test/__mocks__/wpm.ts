import { DEFAULT_WPM, WPM_ID } from '../../src/constants.ts';
import type { SettingsEntry } from '../../src/settings.ts';

export function createMockWPM(value?: number): SettingsEntry {
	return { type: 'number', id: WPM_ID, label: 'Words Per Minute', value: value ?? DEFAULT_WPM };
}
