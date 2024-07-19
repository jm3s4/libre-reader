import type { LibreReader } from '../reader.ts';
import { pauseFactory } from './pause.ts';
import { playFactory } from './play.ts';

export function togglePlayFactory(reader: LibreReader) {
	const play = playFactory(reader);
	const pause = pauseFactory(reader);

	return () => {
		const { context } = reader;

		context.state.isPlaying ? pause() : play();
	};
}
