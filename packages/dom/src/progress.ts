import { computePosition, shift } from '@floating-ui/dom';
import {
	type LibreReader,
	type LibreReaderNode,
	currentChunks,
	followingChunks,
	precedingChunks,
	progress,
} from '@libre-reader/core';
import { html, render, signal } from 'uhtml/preactive';

export function withProgress() {
	return (reader: LibreReader, container: Element): (() => void) => {
		const progressContainer = document.createElement('div');
		progressContainer.setAttribute('data-libre-reader-element', 'progress');
		container.append(progressContainer);
		return mountProgress(reader, progressContainer);
	};
}

function mountProgress(reader: LibreReader, container: HTMLElement): () => void {
	const { context } = reader;

	const totalNodes = signal(reader.context.nodesList.size - 1);
	const currentCheckpoint = signal(reader.context.snapshot.checkpoint);

	const previewVisible = signal(false);
	const previewPosition = signal(0);
	const preview = signal({
		nodeId: 0,
		page: 0,
		text: {
			preceding: '',
			current: '',
			following: '',
		},
	});

	let isDragging = false;
	let snapshotElement: HTMLElement | null = null;
	let sliderElement: HTMLElement | null = null;

	// TODO: make this dynamic
	const CHAPTERS = ['Chapter 1', 'Chapter 2', 'Chapter 3', 'Chapter 4', 'Chapter 5'];

	reader.on('loadAllNodes', () => {
		totalNodes.value = reader.context.nodesList.size - 1;
	});

	context.subscribe(() => {
		currentCheckpoint.value = reader.context.snapshot.checkpoint;
	});

	/**
	 * Calculates the checkpoint based on the client's X position within the progress bar.
	 * This function determines the relative position of a click or touch event within the progress bar
	 * element and returns an estimated checkpoint based on that.
	 *
	 * @param clientX The client's X position.
	 * @returns The calculated checkpoint index, bounded between 0 and the size of current nodes.
	 */
	function calculateCheckpointFromClientX(clientX: number) {
		if (!sliderElement) {
			return 0;
		}

		const trackPosition = clientX - sliderElement.getBoundingClientRect().left;
		const nodeWidth = sliderElement.offsetWidth / totalNodes.value;
		const nodeIndex = trackPosition / nodeWidth;
		return Math.max(0, Math.min(Math.round(nodeIndex), totalNodes.value));
	}

	/**
	 * Updates the visible preview based on the current reader checkpoint with
	 * the current node ID, preceding and following text chunks and current text.
	 *
	 * @param checkpoint The current reader checkpoint that indicates the word index
	 */
	function updatePreview(checkpoint: number) {
		const nodes = currentChunks(reader, { fromCheckpoint: checkpoint });
		if (nodes.length === 0) {
			return;
		}

		const chunksToString = (nodeChunks: LibreReaderNode[]) => nodeChunks.map((node) => node.value).join(' ');

		const precedingNodes = precedingChunks(reader, { fromCheckpoint: checkpoint, size: 10 });
		const followingNodes = followingChunks(reader, { fromCheckpoint: checkpoint, size: 10 });

		preview.value = {
			nodeId: nodes[0].id,
			page: nodes[0].page || 0,
			text: {
				preceding: chunksToString(precedingNodes),
				current: chunksToString(nodes),
				following: chunksToString(followingNodes),
			},
		};
	}

	/**
	 * Updates the position of the preview element based on the client's X position.
	 *
	 * @param clientX The client's X position.
	 */
	function updatePreviewPosition(clientX: number) {
		if (!snapshotElement) {
			return;
		}

		const virtualElement = {
			getBoundingClientRect: () => ({
				width: 0,
				height: 0,
				top: 0,
				bottom: 0,
				right: clientX,
				left: clientX,
				y: 0,
				x: clientX,
			}),
		};

		computePosition(virtualElement, snapshotElement, {
			middleware: [shift({ padding: 12 })],
		}).then(({ x }) => {
			previewPosition.value = x;
		});
	}

	/**
	 * Handles the press event on the progress bar, starting a drag operation either by a click or touch event.
	 *
	 * @param event The mouse or touch event that triggered the press.
	 */
	function handlePress(event: MouseEvent | TouchEvent) {
		if (sliderElement?.contains(event.target as Node)) {
			reader.pause();
			isDragging = true;
			previewVisible.value = false;
			reader.context.update((state) => ({
				...state,
				checkpoint: preview.value.nodeId,
			}));
		}
	}

	/**
	 * Handles the drag or hover events on the window, updating the reader checkpoint
	 * based on the client's X position if the progress bar slider is being dragged.
	 *
	 * @param event The mouse or touch event that triggered the drag.
	 */
	function handleMove(event: MouseEvent | TouchEvent) {
		const isHovering = sliderElement?.contains(event.target as Node);
		if (!(isDragging || isHovering)) {
			previewVisible.value = false;
			return;
		}

		const clientX =
			window.TouchEvent && event instanceof TouchEvent ? event.touches[0].clientX : (event as MouseEvent).clientX;

		const checkpoint = calculateCheckpointFromClientX(clientX);

		updatePreview(checkpoint);
		updatePreviewPosition(clientX);
		previewVisible.value = true;

		if (isDragging) {
			reader.pause();
			reader.context.update((state) => ({
				...state,
				checkpoint,
			}));
		}
	}

	/**
	 * Handles the release event on the window, ending a drag operation either by a click or touch event.
	 */
	function handleRelease() {
		isDragging = false;
		previewVisible.value = false;
	}

	function renderPreview() {
		return html`
			<div
				ref=${(el: HTMLElement) => {
					snapshotElement = el;
				}}
				data-libre-reader-element="progress-preview"
				style=${`left: ${previewPosition.value}px;`}
			>
				<ul data-libre-reader-element="progress-preview-metadata">
					<li>Page: ${preview.value.page}</li>
					<li>Word: ${preview.value.nodeId}</li>
				</ul>

				<p data-libre-reader-element="progress-preview-text">
					${preview.value.text.preceding}
					<mark data-libre-reader-element="progress-preview-highlight">${preview.value.text.current}</mark>
					${preview.value.text.following}
				</p>
			</div>
		`;
	}

	function renderSlider() {
		const progressPercentage = progress(reader);

		return html`
			<div
				ref=${(el: HTMLElement) => {
					sliderElement = el;
				}}
				data-libre-reader-element="progress-slider"
			>
				<div data-libre-reader-element="progress-chapters">${renderChapters()}</div>

				<div
					data-libre-reader-element="progress-track"
					style=${`width: ${progressPercentage}%;`}
				>
					<span
						data-libre-reader-element="progress-handle"
						role="slider"
						aria-label="Slider control for reading progress"
						aria-valuetext="${currentCheckpoint.value}"
						aria-valuemin="0"
						aria-valuemax="100"
						aria-valuenow="${progressPercentage}"
						tabindex="0"
					></span>
				</div>
			</div>
		`;
	}

	function renderChapters() {
		return CHAPTERS.map(
			(chapter) => html`
				<div
					data-libre-reader-element="progress-chapter"
					role="presentation"
				>
					${chapter}
				</div>
			`,
		);
	}

	function renderProgress() {
		return html`${previewVisible.value ? renderPreview() : ''} ${renderSlider()} `;
	}

	render(container, renderProgress);

	container.addEventListener('mousedown', handlePress);
	container.addEventListener('touchstart', handlePress);
	window.addEventListener('mousemove', handleMove);
	window.addEventListener('touchmove', handleMove);
	window.addEventListener('mouseup', handleRelease);
	window.addEventListener('touchend', handleRelease);

	return () => {
		container.removeEventListener('mousedown', handlePress);
		container.removeEventListener('touchstart', handlePress);
		window.removeEventListener('mousemove', handleMove);
		window.removeEventListener('touchmove', handleMove);
		window.removeEventListener('mouseup', handleRelease);
		window.removeEventListener('touchend', handleRelease);
	};
}
