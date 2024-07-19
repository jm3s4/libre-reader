import type { LibreReader } from '../reader.ts';

export function goForwardFactory(reader: LibreReader) {
	return () => {
		const { context, events } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({
			checkpoint: Math.min(context.state.checkpoint + context.wordsPerCycle, context.nodesList.size - 1),
		}));

		events.emit('navigation:goForward');

		return context.nodesList.get(context.state.checkpoint);
	};
}
