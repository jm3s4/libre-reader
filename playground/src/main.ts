import './styles.css';

import '@libre-reader/themes/libre.css';

import { createReader } from '@libre-reader/core';
import { mountReader } from '@libre-reader/dom';
import { Parser } from '@libre-reader/parser-txt';

import pluginEssentials from '@libre-reader/plugin-essentials';
import pluginKeyboardShortcuts from '@libre-reader/plugin-keyboard-shortcuts';
import pluginMicropauses from '@libre-reader/plugin-micropauses';
import pluginOrp from '@libre-reader/plugin-orp';

const parser = new Parser(
	`Hello, everyone! This is LibreReader! It supports plain text, PDF, EPUB, MOBI, DOCX, Markdown and HTML formats. It also supports various plugins that enhance the reader's core capabilities. Check out the README to learn more! 😺`,
);

const reader = createReader({
	parser,
	plugins: [pluginEssentials(), pluginKeyboardShortcuts(), pluginMicropauses(), pluginOrp()],
});

mountReader(reader, {
	attachTo: document.querySelector('#app'),
});
