import type { LibreReader, LibreReaderNode } from '@libre-reader/core';
import DOMPurify from 'dompurify';
import { html, render, signal } from 'uhtml/preactive';

const PRECEDING_NODES_SIZE = 300;
const FOLLOWING_NODES_SIZE = 300;

export function withDisplay() {
	return (reader: LibreReader, container: Element): void => {
		const displayContainer = document.createElement('div');
		displayContainer.setAttribute('data-libre-reader-element', 'display');
		container.append(displayContainer);
		mountDisplay(reader, displayContainer);
	};
}

function mountDisplay(reader: LibreReader, container: HTMLElement): void {
	const {
		context,
		events,
		providers: { displayMutations },
	} = reader;

	const current = signal('');
	const contextNodes = signal<{ preceding: LibreReaderNode[]; following: LibreReaderNode[] }>({
		preceding: [],
		following: context.getFollowingNodes({ size: FOLLOWING_NODES_SIZE }),
	});

	const updateValue = () => {
		contextNodes.value = {
			preceding: context.getPrecedingNodes({ size: PRECEDING_NODES_SIZE }),
			following: context.getFollowingNodes({ size: FOLLOWING_NODES_SIZE }),
		};

		const sanitizedValue = DOMPurify.sanitize(
			displayMutations.applyMutations(context.currentText) ?? context.currentText,
		);

		current.value = sanitizedValue;
	};

	context.subscribe(updateValue);
	events.on('settings:sync', updateValue);
	events.on('settings:update', updateValue);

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
		reader.context.update((state) => ({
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
