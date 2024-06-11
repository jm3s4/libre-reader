import { Parser } from '@librereader/parser-pdf';
import pluginConfetti from '@librereader/plugin-confetti';
import pluginVimMode from '@librereader/plugin-vim-mode';
import pluginZenMode from '@librereader/plugin-zen-mode';
import {
	DEFAULT_EVENTS,
	type InterfaceControl,
	type LibreReader,
	createReader,
	provideInterfaceControls,
	provideShortcuts,
} from 'librereader';
import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

@customElement('libre-reader')
export class LibreReaderWebComponent extends LitElement {
	@state() value = '';
	@state() isLoadingNodes = false;

	reader: LibreReader | undefined;

	eventListeners: { event: string; listener: (event: Event) => void }[] = [];

	connectedCallback() {
		super.connectedCallback();

		this.eventListeners = [];

		for (const event of Object.values(DEFAULT_EVENTS)) {
			const listener = (event: Event) => {
				const customEvent = event as CustomEvent;

				this.dispatchEvent(
					new CustomEvent(customEvent.type, {
						detail: customEvent.detail,
						bubbles: customEvent.bubbles,
						cancelable: customEvent.cancelable,
						composed: customEvent.composed,
					}),
				);
			};

			this.reader?.addEventListener(event, listener);
			this.eventListeners.push({ event, listener });
		}
	}

	disconnectedCallback() {
		super.disconnectedCallback();

		for (const { event, listener } of this.eventListeners) {
			this.reader?.removeEventListener(event, listener);
		}
	}

	firstUpdated() {
		const fileInput = this.querySelector('#input-pdf') as HTMLInputElement;

		fileInput?.addEventListener('change', (event) => {
			const target = event.target as HTMLInputElement;
			const file = target.files?.[0];
			const fileReader = new FileReader();
			fileReader.onload = async () => {
				const parser = new Parser(fileReader.result as ArrayBuffer);

				this.reader = createReader({
					parser,
					options: {
						wordsPerMinute: 600,
					},
					providers: [provideShortcuts(), provideInterfaceControls()],
					plugins: [
						pluginZenMode({
							focusElement: this,
						}),
						pluginVimMode(),
						pluginConfetti(),
					],
				});

				this.isLoadingNodes = true;

				this.reader.addEventListener(DEFAULT_EVENTS.displayNodesLoad, () => {
					this.value = this.reader?.currentValue ?? '';
				});

				this.reader.addEventListener(DEFAULT_EVENTS.allNodesLoad, () => {
					this.isLoadingNodes = false;
				});

				this.reader.addEventListener(DEFAULT_EVENTS.stateChange, (event) => {
					const customEvent = event as CustomEvent;

					if (customEvent.detail.property === '_checkpoint') {
						this.value = this.reader?.currentValue ?? '';
					}

					if (customEvent.detail.property === '_isRepeating') {
						const control = this.querySelector<HTMLButtonElement>('[data-lr-id="toggle-repeat"]');
						control?.setAttribute('data-lr-active', String(Boolean(this.reader?.isRepeating)));
					}

					this.requestUpdate();
				});

				this.reader.addEventListener('plugin:zenModeChange', (event) => {
					const customEvent = event as CustomEvent<boolean>;

					const control = this.querySelector<HTMLButtonElement>('[data-lr-id="toggle-zen-mode"]');
					control?.setAttribute('data-lr-active', String(customEvent.detail));
				});

				this.requestUpdate();
			};

			fileReader.readAsArrayBuffer(file as Blob);
		});
	}

	protected createRenderRoot() {
		return this;
	}

	render() {
		return html`
			<input
				type="file"
				id="input-pdf"
				accept=".pdf"
			/>

			${this.isLoadingNodes ? html` <div data-lr-type="loader">Loading nodes...</div> ` : html``}

			<div data-lr-type="container">${this.renderDisplay()} ${this.renderControls()}</div>
		`;
	}

	renderDisplay() {
		return html` <div data-lr-type="display">${this.value}</div> `;
	}

	renderControls() {
		if (!this.reader?.providers.interfaceControls) {
			return;
		}

		const { controlsLeft, controlsCenter, controlsRight } = this.reader.providers.interfaceControls;

		return html`
			<div data-lr-type="controls">
				<div data-lr-type="controls-left">${controlsLeft.map((control) => this.renderControl(control))}</div>

				<div data-lr-type="controls-center">
					${controlsCenter.map((control) => this.renderControl(control))}
				</div>

				<div data-lr-type="controls-right">${controlsRight.map((control) => this.renderControl(control))}</div>
			</div>
		`;
	}

	renderControl(control: InterfaceControl) {
		if (control.if && !control.if(this.reader)) {
			return;
		}

		return html`
			<button
				data-lr-id="${control.id}"
				data-lr-type="control"
				data-lr-control-type="${control.type}"
				@click="${(event: Event) => control.onClick(this.reader, event)}"
			>
				${control.text}
			</button>
		`;
	}
}
