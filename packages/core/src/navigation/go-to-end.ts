import type { LibreReader } from '../reader.ts';

export function goToEndFactory(reader: LibreReader) {
	return () => {
		const { context, events } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: context.nodesList.size - 1 }));

		events.emit('navigation:goToEnd');
	};
}
