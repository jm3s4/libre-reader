import { Parser } from '@librereader/parser-txt';
import pluginVimMode from '@librereader/plugin-vim-mode';
import pluginZenMode from '@librereader/plugin-zen-mode';
import { DEFAULT_EVENTS, type LibreReader, createReader } from 'librereader';
import { type InterfaceControl, provideInterfaceControls, provideShortcuts } from 'librereader/providers';
import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

@customElement('libre-reader')
export class LibreReaderWebComponent extends LitElement {
	@state() value: string;

	reader: LibreReader;

	eventListeners: { event: string; listener: (event: Event) => void }[] = [];

	constructor() {
		super();

		const nodes = new Parser(
			'Hello, everyone! This is LibreReader with plain parser for testing purposes 😸',
		).getNodes();

		this.reader = createReader({
			nodes,
			options: {},
			providers: [
				provideShortcuts({
					keyboard: {
						isDefaultShortcutsEnabled: true,
					},
					mouse: {
						isScrollGesturesEnabled: true,
					},
				}),
				provideInterfaceControls({
					isDefaultControlsEnabled: true,
				}),
			],
			plugins: [
				pluginZenMode({
					focusElement: this,
				}),
				pluginVimMode(),
			],
		});

		this.value = this.reader.currentValue;

		this.reader.addEventListener(DEFAULT_EVENTS.stateChange, (event) => {
			const customEvent = event as CustomEvent;

			if (customEvent.detail.property === '_checkpoint') {
				this.value = this.reader.currentValue;
			}

			if (customEvent.detail.property === '_isRepeating') {
				const control = this.querySelector<HTMLButtonElement>('[data-lr-id="toggle-repeat"]');
				control?.setAttribute('data-lr-active', String(this.reader.isRepeating));
			}

			this.requestUpdate();
		});

		this.reader.addEventListener('plugin:zenModeChange', (event) => {
			const customEvent = event as CustomEvent<boolean>;

			const control = this.querySelector<HTMLButtonElement>('[data-lr-id="toggle-zen-mode"]');
			control?.setAttribute('data-lr-active', String(customEvent.detail));
		});
	}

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

			this.reader.addEventListener(event, listener);
			this.eventListeners.push({ event, listener });
		}
	}

	disconnectedCallback() {
		super.disconnectedCallback();

		for (const { event, listener } of this.eventListeners) {
			this.reader.removeEventListener(event, listener);
		}
	}

	protected createRenderRoot() {
		return this;
	}

	render() {
		return html` <div data-lr-type="container">${this.renderDisplay()} ${this.renderControls()}</div> `;
	}

	renderDisplay() {
		return html` <div data-lr-type="display">${this.value}</div> `;
	}

	renderControls() {
		if (!this.reader.providers.interfaceControls) {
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
