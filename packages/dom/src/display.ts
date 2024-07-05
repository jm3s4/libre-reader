import { type LibreReader, type LibreReaderNode, followingChunks, precedingChunks, value } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html, render, signal } from 'uhtml/preactive';

const PRECEDING_NODES_SIZE = 300;
const FOLLOWING_NODES_SIZE = 300;

export function mountDisplay(reader: LibreReader, container: HTMLElement) {
	const { ctx } = reader;

	const current = signal('');
	const contextNodes = signal<{ preceding: LibreReaderNode[]; following: LibreReaderNode[] }>({
		preceding: [],
		following: followingChunks(reader, { size: FOLLOWING_NODES_SIZE }),
	});

	const updateValue = () => {
		contextNodes.value = {
			preceding: precedingChunks(reader, { size: PRECEDING_NODES_SIZE }),
			following: followingChunks(reader, { size: FOLLOWING_NODES_SIZE }),
		};

		const v = value(reader);
		const sanitized = DOMPurify.sanitize(reader.api.displayMutations?.applyMutations(v) ?? v);
		current.value = sanitized;
	};

	ctx.subscribe(updateValue);
	reader.eventManager.on('provider:parameters:update', updateValue);

	render(
		container,
		() => html`
			<div data-libre-reader-element="display-context-preceding">
				<div data-libre-reader-element="display-context">
					${renderDisplayContext(reader, contextNodes.value.preceding)}
				</div>
			</div>

			<div
				data-libre-reader-element="display-text"
				.innerHTML=${current.value}
			></div>

			<div data-libre-reader-element="display-context-following">
				<div data-libre-reader-element="display-context">
					${renderDisplayContext(reader, contextNodes.value.following)}
				</div>
			</div>
		`,
	);
}

function renderDisplayContext(reader: LibreReader, nodes: LibreReaderNode[]) {
	return nodes.map((node) => ContextNode(node, reader));
}

const ContextNode = (node: LibreReaderNode, reader: LibreReader) => {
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
			data-libre-reader-element="display-context-node"
			@click=${() => updateCheckpoint(node.id)}
			@keypress=${(event: KeyboardEvent) => event.key === 'Enter' && updateCheckpoint(node.id)}
		>
			${node.value}
		</span>
	`;
};
