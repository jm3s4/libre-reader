import { currentValue, definePlugin } from '@libre-reader/core';

const COMMA_REGEX = /,/;
const PERIOD_REGEX = /\./;
const QUOTATION_MARK_REGEX = /["'«»]/;
const EXCLAMATION_OR_QUESTION_MARK_REGEX = /[¡!¿?]/;
const UNCOMMON_PUNCTUATION_REGEX = /[;:…–—•]/;
const MATH_OPERATION_SYMBOL_REGEX = /[#%&=|°+\-*\/~^`<>≤≥≠√∞π]/;
const BRACKET_REGEX = /[\[\]{}()]/;

export default definePlugin('micropauses', (reader) => {
	const waitTimeDefinitions = [
		{ regex: COMMA_REGEX, increasePercentage: 110 }, // Commas
		{ regex: PERIOD_REGEX, increasePercentage: 200 }, // Periods
		{ regex: QUOTATION_MARK_REGEX, increasePercentage: 110 }, // Quotation marks
		{ regex: EXCLAMATION_OR_QUESTION_MARK_REGEX, increasePercentage: 150 }, // Exclamation and question marks
		{ regex: UNCOMMON_PUNCTUATION_REGEX, increasePercentage: 250 }, // Uncommon punctuation
		{ regex: MATH_OPERATION_SYMBOL_REGEX, increasePercentage: 500 }, // Math operation symbols
		{ regex: BRACKET_REGEX, increasePercentage: 200 }, // Brackets
	];

	reader.api.timerMutations?.registerMutationCallback((waitTime) => {
		const value = currentValue(reader);

		let finalWaitTime = waitTime;

		if (
			value
				.trim()
				.split(' ')
				.some((word) => word.length >= 10)
		) {
			finalWaitTime += increaseWaitTime(waitTime, 100);
		}

		for (const { regex, increasePercentage } of waitTimeDefinitions) {
			if (regex.test(value)) {
				finalWaitTime += increaseWaitTime(waitTime, increasePercentage);
				break;
			}
		}

		return finalWaitTime;
	});
});

function increaseWaitTime(waitTime: number, increasePercentage: number) {
	const multiplier = increasePercentage / 100;
	return waitTime * multiplier;
}
