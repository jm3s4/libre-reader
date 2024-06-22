export type LibreReaderNodeId = number;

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

export type LibreReaderNodeMetadata = {
	fontSize?: number;
	fontStyle?: 'normal' | 'bold' | 'italic';
};

export type LibreReaderNode = Readonly<{
	id: LibreReaderNodeId;
	kind: LibreReaderNodeKind;
	page: number;
	value: string;
	metadata?: LibreReaderNodeMetadata;
}>;
