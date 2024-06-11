import type { LibreReaderNode } from './readerNode.ts';

export type ReaderParserResult = {
	format: 'txt' | 'html' | 'markdown' | 'pdf' | 'epub' | 'mobi' | 'docx';
	nodes: LibreReaderNode[];
	metadata?: ReaderParserResultMetadata;
};

export type ReaderParserResultMetadata = {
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
