export type LibreReaderNodeId = `${'parent' | 'child'}_${number}`;

type Base = Readonly<{
	id: LibreReaderNodeId;
}>;

type BaseMetadata = Record<string, unknown>;

export type LibreReaderParentNodeMetadata = BaseMetadata & {
	page?: number;
};

export type LibreReaderChildNodeMetadata = BaseMetadata & {
	fontStyle?: 'normal' | 'bold' | 'italic';
};

export type LibreReaderParentNode = Base &
	Readonly<{
		kind: 'page';
		metadata?: LibreReaderParentNodeMetadata;
		children?: LibreReaderParentNode[] | LibreReaderChildNode[];
	}>;

export type LibreReaderChildNode = Base &
	Readonly<{
		readonly kind:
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
		value: string;
		metadata?: LibreReaderChildNodeMetadata;
	}>;

export type LibreReaderNode = LibreReaderParentNode | LibreReaderChildNode;

/**
 * Generates a sequential ID for a parent node.
 * @param index The index of the node.
 * @returns A sequential ID for the parent node.
 */
export function generateParentNodeId(index: number): LibreReaderNodeId {
	return `parent_${index}`;
}

/**
 * Generates a sequential ID for a child node.
 * @param index The index of the node.
 * @returns A sequential ID for the child node.
 */
export function generateChildNodeId(index: number): LibreReaderNodeId {
	return `child_${index}`;
}

/**
 * Checks if the input is a LibreReaderParentNode.
 * @param node The node to check.
 * @returns True if the node is a LibreReaderParentNode, false otherwise.
 */
export function isLibreReaderParentNode(node: LibreReaderNode): node is LibreReaderParentNode {
	return ['page'].includes(node.kind);
}

/**
 * Checks if the input is a LibreReaderChildNode.
 * @param node The node to check.
 * @returns True if the node is a LibreReaderChildNode, false otherwise.
 */
export function isLibreReaderChildNode(node: LibreReaderNode): node is LibreReaderChildNode {
	return !isLibreReaderParentNode(node);
}

/**
 * Checks if the input is a valid LibreReaderNode.
 * @param node The node to check.
 * @returns True if the node is a valid LibreReaderNode, false otherwise.
 */
export function isLibreReaderNode(node: unknown): node is LibreReaderNode {
	if (!node || typeof node !== 'object' || !('kind' in node)) {
		return false;
	}

	return isLibreReaderParentNode(node as LibreReaderNode) || isLibreReaderChildNode(node as LibreReaderNode);
}

/**
 * Ensures that the input is a LibreReaderNode.
 * @param node The node to assert as a LibreReaderNode.
 * @throws {Error} Throws an error if the node is not a valid LibreReaderNode.
 */
export function assertIsLibreReaderNode(node: LibreReaderNode): asserts node is LibreReaderChildNode {
	if (!isLibreReaderChildNode(node)) {
		throw new Error(`Expected a LibreReaderNode, but got: ${JSON.stringify(node)}.`);
	}
}
