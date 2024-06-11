import '@librereader/web-component';
import type { LibreReaderWebComponent } from '@librereader/web-component';

import '@unocss/reset/tailwind.css';
import 'virtual:uno.css';
import './style.css';

const libreReader = document.querySelector<LibreReaderWebComponent>('libre-reader');

libreReader?.addEventListener('next', (event) => {
	const customEvent = event as CustomEvent;
	console.log(customEvent.detail.reader.currentNode);
});
