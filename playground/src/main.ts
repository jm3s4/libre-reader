// import '@libre-reader/themes/libre.css';
import '@unocss/reset/tailwind.css';
import 'virtual:uno.css';
import './styles.css';

import { createReader } from '@libre-reader/core';
import { mountReader } from '@libre-reader/dom';
import { Parser } from '@libre-reader/parser-txt';

import pluginEssentials from '@libre-reader/plugin-essentials';
import pluginKeyboardShortcuts from '@libre-reader/plugin-keyboard-shortcuts';
import pluginOrp from '@libre-reader/plugin-orp';
import pluginZenMode from '@libre-reader/plugin-zen-mode';

const element = document.querySelector('#app') as HTMLDivElement;

const DEFAULT_WELCOME_MESSAGE = `
		The extra space between the first and second words is likely due to the grid layout distributing space evenly. To fix this, we need to adjust our approach slightly. Instead of using a grid for the entire sentence, we can use flexbox for overall alignment and only use grid for the center word. Here's an updated version that should resolve this issue.
	`;

const parser = new Parser(DEFAULT_WELCOME_MESSAGE);

const reader = createReader({
	parser,
	plugins: [pluginEssentials(), pluginKeyboardShortcuts(), pluginOrp()],
	withStorage: true,
});

mountReader(reader, {
	attachTo: document.querySelector('#app'),
});

reader.pluginManager.load(
	pluginZenMode({
		fullscreenElement: element.querySelector('[data-libre-reader-element="display"]'),
	}),
);
