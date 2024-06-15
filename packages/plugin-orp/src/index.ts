import consola from 'consola';
import { definePlugin } from 'librereader';

type PluginConfig = {
	highlightColor?: 'automatic' | string;
};

const defaults = (): PluginConfig => ({
	highlightColor: '#f0e68c',
});

export default definePlugin<PluginConfig>('orp', (reader, config) => {
	if (!reader.providers.interfaceDisplay) {
		consola.error('The plugin "orp" requires the provider "interfaceDisplay" to be registered.');
		return;
	}

	const mergedConfig = { ...defaults(), ...config };

	const mode = 'single' as string;

	reader.providers.interfaceDisplay.registerMutationCallback(() => {
		if (mode === 'single') {
			return highlightORP(reader.currentValue.trim(), mergedConfig);
		}

		if (mode === 'all') {
			return reader.currentValue
				.trim()
				.split(' ')
				.filter(Boolean)
				.map((word) => highlightORP(word, mergedConfig))
				.join(' ');
		}

		return reader.currentValue;
	});
});

function highlightORP(text: string, config: PluginConfig) {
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

	if (config.highlightColor === 'automatic') {
		return `${firstPart}<span class="text-primary">${middleChar}</span>${lastPart}`;
	}

	return `${firstPart}<span style="color: ${config.highlightColor}">${middleChar}</span>${lastPart}`;
}
