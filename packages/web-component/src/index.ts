import { Parser } from '@librereader/parser-plain';
import pluginVimMode from '@librereader/plugin-vim-mode';
import pluginZenMode from '@librereader/plugin-zen-mode';
import {
	type InterfaceControl,
	type LibreReader,
	type StateChangeEventDetail,
	createProxiedReader,
	provideInterfaceControls,
	provideShortcuts,
} from 'librereader';
import { LitElement, html } from 'lit';
import { customElement, state } from 'lit/decorators.js';

const EVENTS = [
	'play',
	'pause',
	'next',
	'prev',
	'goToStart',
	'goToEnd',
	'finish',
	'repeat',
	'toggleRepeat',
	'togglePlay',
	'stateChange',
] as const;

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

		this.reader = createProxiedReader({
			nodes,
			options: {},
			providers: [provideShortcuts(), provideInterfaceControls()],
			plugins: [
				pluginZenMode({
					focusElement: this,
				}),
				pluginVimMode(),
			],
		});

		this.value = this.reader.value;

		this.reader.addEventListener('stateChange', (event) => {
			const customEvent = event as CustomEvent<StateChangeEventDetail>;

			if (customEvent.detail.property === '_checkpoint') {
				this.value = this.reader.value;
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

		for (const event of EVENTS) {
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
				<div data-lr-type="controls-left">
					${controlsLeft.map((control) => this.renderControlButton(control))}
				</div>

				<div data-lr-type="controls-center">
					${controlsCenter.map((control) => this.renderControlButton(control))}
				</div>

				<div data-lr-type="controls-right">
					${controlsRight.map((control) => this.renderControlButton(control))}
				</div>
			</div>
		`;
	}

	renderControlButton(control: InterfaceControl) {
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
