import { type LibreReader, type LibreReaderNode, followingChunks, precedingChunks, value } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html, render, signal } from 'uhtml/preactive';

const PRECEDING_NODES_SIZE = 200;
const FOLLOWING_NODES_SIZE = 200;

export function mountDisplay(reader: LibreReader, container: HTMLElement) {
	const { ctx } = reader;

	const current = signal('');
	const contextualNodes = signal<{ preceding: LibreReaderNode[]; following: LibreReaderNode[] }>({
		preceding: [],
		following: followingChunks(reader, { size: FOLLOWING_NODES_SIZE }),
	});

	ctx.subscribe(() => {
		contextualNodes.value = {
			preceding: precedingChunks(reader, { size: PRECEDING_NODES_SIZE }),
			following: followingChunks(reader, { size: FOLLOWING_NODES_SIZE }),
		};

		const v = value(reader);
		const sanitized = DOMPurify.sanitize(reader.api.displayMutations?.applyMutations(v) ?? v);
		current.value = sanitized;
	});

	render(
		container,
		() => html`
			<div data-libre-reader-element="display-contextual-preceding-nodes">
				<div data-libre-reader-element="display-contextual-preceding-nodes-container">
					${renderContextualNodes(reader, contextualNodes.value.preceding)}
				</div>
			</div>

			<div
				data-libre-reader-element="display-text"
				.innerHTML=${current.value}
			></div>

			<div data-libre-reader-element="display-contextual-following-nodes">
				<div data-libre-reader-element="display-contextual-following-nodes-container">
					${renderContextualNodes(reader, contextualNodes.value.following)}
				</div>
			</div>
		`,
	);
}

function renderContextualNodes(reader: LibreReader, nodes: LibreReaderNode[]) {
	return nodes.map((node) => ContextualNode(node, reader));
}

const ContextualNode = (node: LibreReaderNode, reader: LibreReader) => {
	const updateCheckpoint = (id: number) => {
		reader.pause();
		reader.ctx.update((state) => ({
			...state,
			checkpoint: id,
		}));
	};

	return html`
		<span
			role="button"
			tabindex="0"
			data-libre-reader-node-id="${node.id}"
			data-libre-reader-element="contextual-node"
			@click=${() => updateCheckpoint(node.id)}
			@keypress=${(event: KeyboardEvent) => event.key === 'Enter' && updateCheckpoint(node.id)}
		>
			${node.value}
		</span>
	`;
};
