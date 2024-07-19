import type { LibreReaderNode } from './node.ts';
import type { LibreReader } from './reader.ts';

/**
 * Represents a LibreReader node after it's been parsed, excluding the 'id' property.
 * This is useful when obtaining nodes from a parser before they're fully processed and assigned IDs.
 */
export type LibreReaderParsedNode = Omit<LibreReaderNode, 'id'>;

/**
 * Optional metadata that can be extracted from a parsed document if available.
 * Includes details about the book, author, publisher, etc.
 */
export type LibreReaderParserResultMetadata = {
	/** The title of the book or document. */
	title?: string;
	/** URL or path to the book's cover image. */
	cover?: string;
	/** The name of the author. */
	author?: string;
	/** A brief description of the book or document. */
	description?: string;
	/** Information about the publisher. */
	publisher?: {
		/** The name of the publisher. */
		name?: string;
		/** The publication date. */
		date?: Date;
	};
	/** The ISBN (International Standard Book Number) of the book. */
	isbn?: string;
	/** The total number of pages in the book. */
	pageCount?: number;
	/** The total number of words in the book. */
	wordCount?: number;
	/** The primary language of the book or document. */
	language?: string;
	/** Categories or genres associated with the book. */
	categories?: string[];
	/** An array of strings representing the table of contents. */
	tableOfContents?: string[];
};

/**
 * Defines the interface for a LibreReader parser.
 * Parsers extract `LibreReaderParsedNode` objects from different text formats.
 */
export interface LibreReaderParser {
	/**
	 * Fetches an iterable or async iterable parsed node, either synchronously as an `Iterable` or asynchronously as an `AsyncIterable`.
	 * @returns An iterable or async iterable of `LibreReaderParsedNode` object.
	 */
	getNode(): Iterable<LibreReaderParsedNode> | AsyncIterable<LibreReaderParsedNode>;

	/**
	 * Extracts metadata (if available) from the document being parsed.
	 * @returns An object containing metadata (`LibreReaderParserResultMetadata`) or `undefined` if no metadata is found.
	 */
	getMetadata(): LibreReaderParserResultMetadata | undefined | Promise<LibreReaderParserResultMetadata | undefined>;
}

export class LibreReaderParserLoader {
	#parser: LibreReaderParser;

	constructor(parser: LibreReaderParser) {
		this.#parser = parser;
	}

	async load(reader: LibreReader) {
		const { context, events } = reader;

		if (!this.#parser) {
			throw new Error(
				'No parser provided. LibreReader requires a parser to process text nodes. Ensure you pass one of the supported parsers.',
			);
		}

		let nodeId = 0;
		let partialWord = '';

		for await (const node of this.#parser.getNode()) {
			if (node.value.endsWith('-')) {
				partialWord = node.value;
				continue;
			}

			if (partialWord.trim()) {
				context.nodesList.set(nodeId, {
					...node,
					id: nodeId,
					value: `${partialWord.slice(0, -1)}${node.value}`,
				});
				partialWord = '';
			} else {
				context.nodesList.set(nodeId, { ...node, id: nodeId });
			}

			nodeId++;

			if (!context.state.hasLoadedFirstNodes && context.nodesList.size % context.wordsPerCycle === 0) {
				context.update(() => ({ hasLoadedFirstNodes: true }));
				events.emit('loadFirstNodes');
			}
		}

		context.update(() => ({ hasLoadedAllNodes: true }));
		events.emit('loadAllNodes');
	}
}
