export type LibreReaderNodeKind =
	| 'page'
	//
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6'
	| 'text'
	| 'blockquote'
	| 'code'
	| 'link'
	| 'unorderedList'
	| 'orderedList'
	| 'table'
	| 'image'
	| 'video';

export type LibreReaderNodeMetadata = {
	page?: number;
	fontStyle?: 'normal' | 'bold' | 'italic';
};

export type LibreReaderNode = {
	id: number;
	kind: LibreReaderNodeKind;
	value: string;
	metadata?: LibreReaderNodeMetadata;
	children?: LibreReaderNode[];
};
