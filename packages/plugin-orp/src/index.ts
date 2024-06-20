import { type PluginParameterCheckbox, type PluginParameterText, definePlugin } from 'librereader';

export default definePlugin('orp', (reader) => {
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
		if: (reader) => reader.providers.pluginParameters.getParameter('orp-highlight-custom-color')?.value === true,
	});

	reader.providers.display.registerMutationCallback((text) => {
		const mode = reader.providers.pluginParameters.getParameter('orp-highlight-mode')?.value;

		const isCustomColor =
			reader.providers.pluginParameters.getParameter<PluginParameterCheckbox>(
				'orp-highlight-custom-color',
			)?.value;

		const customColor =
			reader.providers.pluginParameters.getParameter<PluginParameterText>('orp-highlight-color')?.value;

		if (mode === 'single') {
			return highlightORP(text, { isCustomColor, customColor });
		}

		if (mode === 'all') {
			return text
				.split(' ')
				.filter(Boolean)
				.map((word) => highlightORP(word, { isCustomColor, customColor }))
				.join(' ');
		}

		return text;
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
