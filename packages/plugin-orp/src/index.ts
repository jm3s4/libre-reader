import consola from 'consola';
import { definePlugin, type PluginParameterCheckbox, type PluginParameterText } from 'librereader';

export default definePlugin('orp', (reader) => {
	if (!reader.providers.display) {
		consola.error('The plugin "orp" requires the provider "display" to be registered.');
		return;
	}

	if (!reader.providers.pluginParameters) {
		consola.error('The plugin "orp" requires the provider "pluginParameters" to be registered.');
		return;
	}

	reader.providers.pluginParameters.addParameter({
		type: 'radio-group',
		id: 'orp-highlight-mode',
		options: [
			{ label: 'None', value: 'none' },
			{ label: 'Single', value: 'single' },
			{ label: 'All', value: 'all' },
		],
		label: 'ORP mode',
		value: 'single',
	});

	reader.providers.pluginParameters.addParameter({
		type: 'checkbox',
		id: 'orp-highlight-custom-color',
		label: 'ORP custom color',
		value: false,
	});

	reader.providers.pluginParameters.addParameter({
		type: 'color',
		id: 'orp-highlight-color',
		label: 'ORP highlight color',
		value: '',
		if: (reader) => reader.providers.pluginParameters?.getParameter('orp-highlight-custom-color')?.value === true,
	});

	reader.providers.display.registerMutationCallback(() => {
		const mode = reader.providers.pluginParameters?.getParameter('orp-highlight-mode')?.value;

		const isCustomColor =
			reader.providers.pluginParameters?.getParameter<PluginParameterCheckbox>(
				'orp-highlight-custom-color',
			)?.value;

		const customColor =
			reader.providers.pluginParameters?.getParameter<PluginParameterText>('orp-highlight-color')?.value;

		if (mode === 'single') {
			return highlightORP(reader.currentValue.trim(), { isCustomColor, customColor });
		}

		if (mode === 'all') {
			return reader.currentValue
				.trim()
				.split(' ')
				.filter(Boolean)
				.map((word) => highlightORP(word, { isCustomColor, customColor }))
				.join(' ');
		}

		return reader.currentValue;
	});
});

function highlightORP(
	text: string,
	{ isCustomColor, customColor }: { isCustomColor: boolean | undefined; customColor: string | undefined },
) {
	let middleIndex = Math.floor(text.length / 2);
	let middleChar = text[middleIndex];

	// If the middle character is a space, decrement the index to get the previous character.
	if (middleChar?.trim() === '') {
		middleIndex--;
		middleChar = text[middleIndex] || '';
	}

	// If the middle character is a punctuation character (such as . , ; ! ? etc.), decrement the index to get the previous character.
	if (/\p{P}/gu.test(middleChar?.trim())) {
		middleIndex--;
		middleChar = text[middleIndex] || '';
	}

	const firstPart = text.substring(0, middleIndex);
	const lastPart = text.substring(middleIndex + 1);

	if (isCustomColor) {
		return `${firstPart}<span style="color: ${customColor || '#000'}">${middleChar}</span>${lastPart}`;
	}

	return `${firstPart}<span class="text-primary">${middleChar}</span>${lastPart}`;
}
