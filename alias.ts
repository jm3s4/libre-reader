import { resolve } from 'node:path';

function r(p: string) {
	return resolve(__dirname, p);
}

export const alias: Record<string, string> = {
	'@lectora/parser-docx': r('./packages/parser-docx/src/'),
	'@lectora/parser-ebook': r('./packages/parser-ebook/src/'),
	'@lectora/parser-epub': r('./packages/parser-epub/src/'),
	'@lectora/parser-html': r('./packages/parser-html/src/'),
	'@lectora/parser-markdown': r('./packages/parser-markdown/src/'),
	'@lectora/parser-pdf': r('./packages/parser-pdf/src/'),
	'@lectora/parser-plain': r('./packages/parser-plain/src/'),
	'@lectora/plugin-library': r('./packages/plugin-library/src/'),
	'@lectora/plugin-music': r('./packages/plugin-music/src/'),
	'@lectora/plugin-speech-to-text': r('./packages/plugin-speech/src/'),
	'@lectora/plugin-zen-mode': r('./packages/plugin-zen/src/'),
	lectora: r('./packages/lectora/src/'),
};
