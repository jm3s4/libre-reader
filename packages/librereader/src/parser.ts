import type { LibreReaderNode } from './node.ts';

export interface LibreReaderParser {
	getNodes(): Iterable<LibreReaderNode> | AsyncIterable<LibreReaderNode>;
}

export type LibreReaderParserResult = {
	format: 'txt' | 'html' | 'markdown' | 'pdf' | 'epub' | 'mobi' | 'docx';
	nodes: LibreReaderNode[];
	metadata?: LibreReaderParserResultMetadata;
};

export type LibreReaderParserResultMetadata = {
	title?: string;
	cover?: string;
	author?: string;
	description?: string;
	publisher: {
		name?: string;
		date?: Date;
	};
	isbn?: string;
	pageCount?: number;
	wordsCount?: number;
	language?: string;
	categories?: string[];
	tableOfContents?: string[];
};
