export type TextNodeId = string;

export type TextNodeKind =
	| 'paragraph'
	| 'heading1'
	| 'heading2'
	| 'heading3'
	| 'heading4'
	| 'heading5'
	| 'heading6'
	| 'anchor';

export type TextNode = {
	readonly id: TextNodeId;
	kind: TextNodeKind;
	value: string;
	_id?: TextNodeId;
};
