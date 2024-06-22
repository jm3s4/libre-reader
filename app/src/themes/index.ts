import type { Preset } from 'unocss';
import { type PresetThemeOptions, presetTheme } from 'unocss-preset-theme';
import type { Theme } from 'unocss/preset-mini';
import { cafe } from './cafe';
import { oldSchool } from './old-school';

const builtInThemes = {
	cafe: cafe(),
	'old-school': oldSchool(),
};

type PresetOptions = Omit<PresetThemeOptions<Theme>, 'theme'>;

export function presetLibreReaderThemes(options: PresetOptions = {}): Preset<Theme> {
	const { prefix = '--un-preset-libre-reader', selectors } = options;

	return presetTheme<Theme>({
		prefix,
		selectors,
		theme: {
			...builtInThemes,
		},
	}) as unknown as Preset<Theme>;
}
