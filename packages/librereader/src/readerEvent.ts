export class LibreReaderEventTarget extends EventTarget {
	constructor() {
		super();

		this.addEventListener = this.addEventListener.bind(this);
		this.removeEventListener = this.removeEventListener.bind(this);
		this.dispatchEvent = this.dispatchEvent.bind(this);
	}
}
