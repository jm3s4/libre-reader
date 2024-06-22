/**
 * Inserts a new Map entry before a specified key.
 *
 * @remarks
 * - If the entry key is the same as the before key, the entry will be moved to the existing before key position.
 *
 * @param map - The Map to insert into.
 * @return A new updated Map with the new entry inserted.
 */
function insertBefore<K extends string, V>(
	map: Map<K, V>,
	{ beforeKey, entryKey, entry }: { beforeKey: K; entryKey: K; entry: V },
): Map<K, V> {
	const entries = Array.from(map.entries());
	const beforeIndex = entries.findIndex(([key]) => key === beforeKey);

	if (beforeIndex === -1) {
		return new Map([...map, [entryKey, entry]]);
	}

	entries.splice(beforeIndex, beforeKey === entryKey ? 1 : 0, [entryKey, entry]);
	return new Map(entries);
}
/**
 * Inserts a new Map entry after a specified key.
 *
 * @remarks
 * - If the entry key is the same as the after key, the entry will be moved to the existing after key position.
 *
 * @param map - The Map to insert into.
 * @param params - The parameters for the insertion.
 * @param params.afterKey - The key after which to insert the new entry.
 * @param params.entry - The entry to insert.
 * @return A new updated Map with the new entry inserted.
 */
function insertAfter<K, V>(
	map: Map<K, V>,
	{ afterKey, entryKey, entry }: { afterKey: K; entryKey: K; entry: V },
): Map<K, V> {
	const entries = Array.from(map.entries());
	const afterIndex = entries.findIndex(([key]) => key === afterKey);

	if (afterIndex === -1) {
		return new Map([...map, [entryKey, entry]]);
	}

	const insertIndex = afterIndex + (afterKey === entryKey ? 0 : 1);
	entries.splice(insertIndex, afterKey === entryKey ? 1 : 0, [entryKey, entry]);
	return new Map(entries);
}

export const map = {
	insertBefore,
	insertAfter,
};
