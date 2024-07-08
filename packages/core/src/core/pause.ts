import type { LibreReader } from '../reader.ts';

export const definePauseFunction = (reader: LibreReader) => {
	/**
	 * Pauses the reader play state.
	 */
	return (): void => {
		const { context } = reader;

		context.update(() => ({ isPlaying: false }));
	};
};
