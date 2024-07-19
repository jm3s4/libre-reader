import type { LibreReader } from '../reader.ts';

export function goToStartFactory(reader: LibreReader) {
	return () => {
		const { context, events } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: 0 }));

		events.emit('navigation:goToStart');
	};
}
