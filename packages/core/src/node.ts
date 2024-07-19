import type { LibreReader } from './reader';

/**
 * A unique identifier for a LibreReader node.
 */
export type LibreReaderNodeId = number;

/**
 * The type of a LibreReader node.
 * This indicates the semantic role of the node within the document's structure and content.
 */
export type LibreReaderNodeKind =
	| 'text'
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6'
	| 'blockquote'
	| 'code'
	| 'link'
	| 'unorderedList'
	| 'orderedList'
	| 'table'
	| 'image'
	| 'video';

/**
 * A flexible type for storing additional metadata associated with a LibreReader node.
 * This can include custom properties or attributes relevant to the specific node that could
 * be accessed by a plugin to customize the behavior based on the node's metadata.
 *
 * @example
 *
 * // For a text node:
 * {
 *    style: 'italic',
 *    fontSize: 14,
 *    color: '#333333'
 * }
 *
 * // For an image node:
 * {
 *    width: 300,
 *    height: 200,
 *    altText: 'A scenic landscape'
 * }
 *
 * // For a heading node:
 * {
 *    anchorId: 'section-2.3'
 * }
 */
export type LibreReaderNodeMetadata = Record<string, unknown>;

/**
 * Represents a single node within the LibreReader document.
 *
 * Each node encapsulates a fundamental unit of content, metadata, and structural information.
 * Nodes can represent individual words, images, headings, or other elements within the parsed document.
 *
 * @remarks
 * LibreReaderNodes are flat and do not contain nested nodes. They are organized sequentially to represent
 * the linear flow of the document's content.
 *
 * @example
 * ```typescript
 * const textNode: LibreReaderNode = {
 *   id: 123,
 *   kind: 'text',
 *   value: 'This is a text node.',
 * };
 * ```
 */
export type LibreReaderNode = Readonly<{
	/** @see {@link LibreReaderNodeId} */
	id: LibreReaderNodeId;

	/** @see {@link LibreReaderNodeKind} */
	kind: LibreReaderNodeKind;

	/** The primary content of the node.
	 *  - For text nodes, this is the actual text.
	 *  - For other nodes (e.g., images), this might be a URL or other relevant data.
	 */
	value: string;

	/**
	 * (Optional) The page number on which this node appears.
	 * May not be applicable for all document formats or parsers.
	 */
	page?: number;

	/**
	 * (Optional) Additional metadata associated with this node.
	 * @see {@link LibreReaderNodeMetadata}
	 */
	metadata?: LibreReaderNodeMetadata;
}>;

export class LibreReaderNodesLoader {
	#nodes: LibreReaderNode[];

	constructor(nodes: LibreReaderNode[]) {
		this.#nodes = nodes;
	}

	async load(reader: LibreReader) {
		const { context, events } = reader;

		for (const node of this.#nodes ?? []) {
			context.nodesList.set(node.id, node);

			if (!context.state.hasLoadedFirstNodes && context.nodesList.size % context.wordsPerCycle === 0) {
				context.update(() => ({ hasLoadedFirstNodes: true }));
				events.emit('loadFirstNodes');
			}
		}

		context.update(() => ({ hasLoadedAllNodes: true }));
		events.emit('loadAllNodes');
	}
}
