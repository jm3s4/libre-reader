import type { LibreReader } from '../reader.ts';

export function pauseFactory(reader: LibreReader) {
	return () => {
		const { context, events } = reader;

		context.update(() => ({ isPlaying: false }));

		events.emit('navigation:pause');
	};
}
