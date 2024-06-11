import confetti from 'canvas-confetti';
import { definePlugin } from 'librereader';

type PluginConfig = {
	isEnabled: boolean;
};

const defaults = (): PluginConfig => ({
	isEnabled: true,
});

export default definePlugin<PluginConfig>((reader, config) => {
	const mergedConfig: PluginConfig = { ...defaults(), ...config };

	if (!mergedConfig.isEnabled) {
		return;
	}

	const listenerHandler = () => {
		confetti({
			particleCount: 100,
			spread: 200,
			origin: { y: 0.5 },
		});
	};

	reader.addEventListener('finish', listenerHandler);

	return () => {
		reader.removeEventListener('finish', listenerHandler);
	};
});
