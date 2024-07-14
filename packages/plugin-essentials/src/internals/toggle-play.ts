import type { LibreReader } from '@libre-reader/core';

export function togglePlay(reader: LibreReader) {
	if (reader.context.snapshot.isPlaying) {
		reader.pause();
	} else {
		reader.play();
	}
}
