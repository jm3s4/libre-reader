import {
	RENDER_ACCEPT_BUTTON_ID,
	RENDER_CANCEL_BUTTON_ID,
	RENDER_DIALOG_ID,
	RENDER_RECORD_BUTTON_ID,
	RENDER_RECORD_VALUE,
} from './handle-render.ts';

type HandleOnMountOptions = {
	element: HTMLElement;
	onAccept?: (newKey: string) => void;
	onCancel?: () => void;
};

const KEY_MAP: Record<string, string> = {
	' ': 'space',
	Escape: 'esc',
	ArrowUp: 'up',
	ArrowDown: 'down',
	ArrowLeft: 'left',
	ArrowRight: 'right',
};

const convertKey = (key: string) => KEY_MAP[key] || key.toLowerCase();

export function handleOnMount({ element, onAccept, onCancel }: HandleOnMountOptions) {
	const dialog = element.querySelector(`#${RENDER_DIALOG_ID}`);
	const acceptButton = element.querySelector(`#${RENDER_ACCEPT_BUTTON_ID}`);
	const cancelButton = element.querySelector(`#${RENDER_CANCEL_BUTTON_ID}`);
	const recordButton = element.querySelector(`#${RENDER_RECORD_BUTTON_ID}`);
	const recordValue = element.querySelector(`#${RENDER_RECORD_VALUE}`);

	let keyBind = '';

	if (!(dialog && acceptButton && cancelButton && recordButton && recordValue)) {
		console.error('Something went wrong with the plugin-keybindings-recorder plugin.', {
			dialog,
			acceptButton,
			cancelButton,
			recordButton,
			recordValue,
		});
		return;
	}

	let isRecording = false;

	function handleKeyDown(event: KeyboardEvent) {
		event.preventDefault();

		if (!isRecording) {
			return;
		}

		const newShortcut: string[] = [];

		if (event.ctrlKey) {
			newShortcut.push('ctrl');
		}
		if (event.altKey) {
			newShortcut.push('alt');
		}
		if (event.shiftKey) {
			newShortcut.push('shift');
		}
		if (event.metaKey) {
			newShortcut.push('meta');
		}
		if (event.key !== 'Control' && event.key !== 'Alt' && event.key !== 'Shift' && event.key !== 'Meta') {
			newShortcut.push(convertKey(event.key));
		}

		keyBind = newShortcut.join('+');

		(recordValue as HTMLElement).textContent = keyBind;
	}

	dialog.addEventListener('sl-show', () => {
		isRecording = true;

		window.addEventListener('keydown', handleKeyDown);
	});

	dialog.addEventListener('sl-hide', () => {
		isRecording = false;
		recordValue.textContent = '';

		window.removeEventListener('keydown', handleKeyDown);
	});

	dialog.addEventListener('sl-request-close', (event) => {
		if ((event as CustomEvent).detail.source === 'overlay') {
			event.preventDefault();
		}
	});

	acceptButton.addEventListener('click', () => {
		hideDialog();

		onAccept?.(keyBind);
	});

	cancelButton.addEventListener('click', () => {
		hideDialog();

		onCancel?.();
	});

	recordButton.addEventListener('click', () => {
		showDialog();
	});

	function showDialog() {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(dialog as any).show();
	}

	function hideDialog() {
		(recordValue as HTMLElement).textContent = '';

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(dialog as any).hide();
	}
}
