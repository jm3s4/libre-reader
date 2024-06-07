import type { Preset } from 'unocss';
import { type PresetThemeOptions, presetTheme } from 'unocss-preset-theme';
import type { Theme } from 'unocss/preset-mini';
import { cafe } from './themes/cafe';
import { oldSchool } from './themes/old-school';

const builtInThemes = {
	cafe: cafe(),
	'old-school': oldSchool(),
};

type PresetOptions = Omit<PresetThemeOptions<Theme>, 'theme'>;

export function presetLectora(options: PresetOptions = {}): Preset<Theme> {
	const { prefix = '--un-preset-lectora', selectors } = options;

	return presetTheme<Theme>({
		prefix,
		selectors,
		theme: {
			...builtInThemes,
		},
	});
}
