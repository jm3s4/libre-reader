import type { LibreReader } from '../reader.ts';

export function goBackwardFactory(reader: LibreReader) {
	return () => {
		const { context, events } = reader;

		if (context.nodesList.size === 0 || context.wordsPerCycle < 0) {
			return;
		}

		context.update((state) => ({
			...state,
			checkpoint: Math.max(context.state.checkpoint - context.wordsPerCycle, 0),
		}));

		events.emit('navigation:goBackward');

		return context.nodesList.get(context.state.checkpoint);
	};
}
