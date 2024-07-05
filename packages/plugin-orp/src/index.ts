import { type ParameterCheckbox, type ParameterText, definePlugin } from '@libre-reader/core';
import Graphemer from 'graphemer';

const WHITESPACE_PUNCTUATION = /^[\s\p{P}]$/u;

export default definePlugin('orp', (reader) => {
	reader.api.parameters?.addParameter({
		type: 'radio-group',
		variant: 'button',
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
		htmlLabelHint: "If disabled, the theme's primary color will be used.",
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
	const splitter = new Graphemer();
	const graphemes = splitter.splitGraphemes(text);

	let middleIndex = Math.floor(graphemes.length / 2);

	// Adjust middleIndex if it's whitespace or punctuation
	while (middleIndex > 0 && WHITESPACE_PUNCTUATION.test(graphemes[middleIndex])) {
		middleIndex--;
	}

	const firstPart = graphemes.slice(0, middleIndex).join('');
	const middlePart = graphemes[middleIndex] || '';
	const lastPart = graphemes.slice(middleIndex + 1).join('');

	const highlightColor = isCustomColor ? `color: ${customColor || '#000'};` : '';

	return `    		
		<div style="display: flex;">
			<span style="text-align: right; flex: 1;">${firstPart}</span>
			<span data-libre-reader-plugin-orp-highlight style="${highlightColor}">${middlePart}</span>
			<span style="text-align: left; flex: 1;">${lastPart}</span>
		</div>		
	`.trim();
}
