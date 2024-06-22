import { definePlugin } from 'libre-reader';

const COMMA_REGEX = /,/;
const PERIOD_REGEX = /\./;
const QUOTATION_MARK_REGEX = /["'«»]/;
// biome-ignore lint/suspicious/noControlCharactersInRegex: <explanation>
const ACCENT_REGEX = /[^\u0000-\u007F]/;
const EXCLAMATION_OR_QUESTION_MARK_REGEX = /[¡!¿?]/;
const UNCOMMON_PUNCTUATION_REGEX = /[;:…–—•]/;
const MATH_OPERATION_SYMBOL_REGEX = /[#%&=|°+\-*\/~^`<>≤≥≠√∞π]/;
const BRACKET_REGEX = /[\[\]{}()]/;

export default definePlugin('micropauses', (reader) => {
	const waitTimeDefinitions = [
		{ regex: COMMA_REGEX, increasePercentage: 180 }, // Commas
		{ regex: PERIOD_REGEX, increasePercentage: 700 }, // Periods
		{ regex: QUOTATION_MARK_REGEX, increasePercentage: 110 }, // Quotation marks
		{ regex: ACCENT_REGEX, increasePercentage: 200 }, // Accents
		{ regex: EXCLAMATION_OR_QUESTION_MARK_REGEX, increasePercentage: 150 }, // Exclamation and question marks
		{ regex: UNCOMMON_PUNCTUATION_REGEX, increasePercentage: 500 }, // Uncommon punctuation
		{ regex: MATH_OPERATION_SYMBOL_REGEX, increasePercentage: 800 }, // Math operation symbols
		{ regex: BRACKET_REGEX, increasePercentage: 400 }, // Brackets
	];

	reader.providers.playState.registerWaitTimeMutationCallback((waitTime) => {
		const currentValue = reader.currentValue;
		let finalWaitTime = waitTime;

		if (
			currentValue
				.trim()
				.split(' ')
				.some((word) => word.length >= 10)
		) {
			finalWaitTime += increaseWaitTime(waitTime, 200);
		}

		for (const { regex, increasePercentage } of waitTimeDefinitions) {
			if (regex.test(currentValue)) {
				finalWaitTime += increaseWaitTime(waitTime, increasePercentage);
			}
		}

		return finalWaitTime;
	});
});

function increaseWaitTime(waitTime: number, increasePercentage: number) {
	const multiplier = increasePercentage / 100;
	return waitTime * multiplier;
}
