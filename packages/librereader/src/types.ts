export type LibreReaderNodeKind =
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6'
	| 'span'
	| 'paragraph'
	| 'blockquote'
	| 'code'
	| 'link'
	| 'unorderedList'
	| 'orderedList'
	| 'listItem'
	| 'image'
	| 'video';

export type LibreReaderNode = {
	id: number;
	kind: LibreReaderNodeKind;
	value: string;
};
