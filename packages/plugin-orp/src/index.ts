import { type ParameterCheckbox, type ParameterText, definePlugin } from '@libre-reader/core';

export default definePlugin('orp', (reader) => {
	reader.api.parameters?.addParameter({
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

	reader.api.parameters?.addParameter({
		type: 'switch',
		id: 'orp-highlight-custom-color',
		label: 'ORP custom color',
		value: false,
	});

	reader.api.parameters?.addParameter({
		type: 'color',
		id: 'orp-highlight-color',
		label: 'ORP highlight color',
		value: '',
		if: (reader) => reader.api.parameters?.getParameter('orp-highlight-custom-color')?.value === true,
	});

	reader.api.displayMutations?.registerMutationCallback((text) => {
		const mode = reader.api.parameters?.getParameter('orp-highlight-mode')?.value;

		const isCustomColor =
			reader.api.parameters?.getParameter<ParameterCheckbox>('orp-highlight-custom-color')?.value;

		const customColor = reader.api.parameters?.getParameter<ParameterText>('orp-highlight-color')?.value;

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

	const highlightColor = isCustomColor ? `color: ${customColor || '#000'};` : '';

	return `    		
	    <div style="display: flex;">
			<span style="text-align: right; flex: 1;">${firstPart}</span>
			<span data-libre-reader-plugin-orp-highlight style="${highlightColor}">${middleChar}</span>
			<span style="text-align: left; flex: 1;">${lastPart}</span>
		</div>		
	`.trim();
}
