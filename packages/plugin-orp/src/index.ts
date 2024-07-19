import { type LibreReader, type SettingsEntry, type StoreSettingsEntry, definePlugin } from '@libre-reader/core';
import Graphemer from 'graphemer';

const WHITESPACE_AND_PUNCTUATION_REGEX = /^[\s\p{P}]$/u;

const CSS_VAR_PREFIX = '--libre-reader-plugin-orp';
const CSS_VAR_HIGHLIGHT_COLOR = `${CSS_VAR_PREFIX}-highlight-color`;
const CSS_VAR_FOCAL_GUIDES_COLOR = `${CSS_VAR_PREFIX}-focal-guides-color`;
const CSS_VAR_FOCAL_GUIDES_SIZE = `${CSS_VAR_PREFIX}-focal-guides-size`;
const CSS_VAR_FOCAL_RULER_COLOR = `${CSS_VAR_PREFIX}-focal-ruler-color`;
const CSS_VAR_FOCAL_RULER_SIZE = `${CSS_VAR_PREFIX}-focal-ruler-size`;
const CSS_VAR_FOCAL_RULER_PADDING = `${CSS_VAR_PREFIX}-focal-ruler-padding`;

const DEFAULT_HIGHLIGHT_COLOR = 'var(--libre-reader-brand)';
const DEFAULT_FOCAL_GUIDES_COLOR = 'var(--libre-reader-brand)';
const DEFAULT_FOCAL_GUIDES_SIZE = 4;
const DEFAULT_FOCAL_RULER_COLOR = 'var(--libre-reader-brand)';
const DEFAULT_FOCAL_RULER_SIZE = 4;
const DEFAULT_FOCAL_RULER_PADDING = 36;

export type HighlightOptions = {
	isEnabled: boolean;
	highlightColor: string;
	focalGuidesColor: string;
	focalGuidesSize: number;
	focalRulerColor: string;
	focalRulerSize: number;
	focalRulerPadding: number;
};

export default definePlugin(async (reader) => {
	await setupSettings(reader);
	setupCallbacks(reader);
});

async function setupSettings(reader: LibreReader) {
	const settingsEntries: SettingsEntry[] = [
		{
			tab: 'ORP',
			type: 'color',
			id: 'orp-highlight-color',
			label: 'Highlight color',
			value: DEFAULT_HIGHLIGHT_COLOR,
		},
		{
			tab: 'ORP',
			group: 'Focal guides',
			type: 'color',
			id: 'orp-focal-guides-color',
			label: 'Focal guides color',
			value: DEFAULT_FOCAL_GUIDES_COLOR,
		},
		{
			tab: 'ORP',
			group: 'Focal guides',
			type: 'range',
			id: 'orp-focal-guides-size',
			label: 'Focal guides size',
			value: DEFAULT_FOCAL_GUIDES_SIZE,
			min: 0,
			max: 20,
			step: 1,
		},
		{
			tab: 'ORP',
			group: 'Focal guides',
			type: 'color',
			id: 'orp-focal-ruler-color',
			label: 'Focal ruler color',
			value: DEFAULT_FOCAL_RULER_COLOR,
		},
		{
			tab: 'ORP',
			group: 'Focal guides',
			type: 'range',
			id: 'orp-focal-ruler-size',
			label: 'Focal ruler size',
			value: DEFAULT_FOCAL_RULER_SIZE,
			min: 0,
			max: 20,
			step: 1,
		},
		{
			tab: 'ORP',
			group: 'Focal guides',
			type: 'range',
			id: 'orp-focal-ruler-padding',
			label: 'Focal ruler padding',
			value: DEFAULT_FOCAL_RULER_PADDING,
			min: DEFAULT_FOCAL_RULER_PADDING,
			max: 100,
			step: 1,
		},
	];

	for (const entry of settingsEntries) {
		const storedEntry = await reader.storage.get<StoreSettingsEntry>('settings', entry.id);
		reader.settings.addEntry({ ...entry, value: storedEntry?.value ?? entry.value } as SettingsEntry);
	}
}

function setupCallbacks(reader: LibreReader) {
	reader.providers.displayMutations.registerMutationCallback((text) =>
		highlightORP(text, getHighlightOptions(reader)),
	);
}

function getHighlightOptions(reader: LibreReader): HighlightOptions {
	return {
		isEnabled: reader.settings.getEntryValue<boolean>('orp-is-enabled'),
		highlightColor: reader.settings.getEntryValue<string>('orp-highlight-color'),
		focalGuidesColor: reader.settings.getEntryValue<string>('orp-focal-guides-color'),
		focalGuidesSize: reader.settings.getEntryValue<number>('orp-focal-guides-size'),
		focalRulerPadding: reader.settings.getEntryValue<number>('orp-focal-ruler-padding'),
		focalRulerColor: reader.settings.getEntryValue<string>('orp-focal-ruler-color'),
		focalRulerSize: reader.settings.getEntryValue<number>('orp-focal-ruler-size'),
	};
}

/**
 * Highlights the optimal recognition point (ORP) of a word or sentence.
 *
 * @param text The text to highlight.
 * @param options The options for highlighting.
 * @param options.mode The mode for highlighting.
 * @param options.useFocalGuides Whether to use focal guides.
 * @param options.useCustomColor Whether to use a custom color.
 * @param options.customColor The custom color.
 * @return The highlighted HTML string.
 */
function highlightORP(text: string, options: HighlightOptions): string {
	const graphemes = new Graphemer().splitGraphemes(text);
	const midpoint = getMidpoint(graphemes);

	setCssVariables(options);

	const before = `<span data-libre-reader-plugin-orp-before>${graphemes.slice(0, midpoint).join('')}</span>`;
	const highlight = `<span data-libre-reader-plugin-orp-highlight style="color: var(--libre-reader-plugin-orp-highlight-color)">${graphemes[midpoint]}</span>`;
	const after = `<span data-libre-reader-plugin-orp-after>${graphemes.slice(midpoint + 1).join('')}</span>`;

	return `
		<div data-libre-reader-element='plugin-orp'>
			${before}${highlight}${after}			
		</div>
	`;
}

/**
 * Returns the index of the middle element in the given array of graphemes,
 * excluding any whitespace or punctuation characters.
 *
 * @param graphemes The array of graphemes to find the middle index of.
 * @return The index of the middle element in the array, or 0 if the array is empty.
 */
function getMidpoint(graphemes: string[]) {
	let middleIndex = Math.floor(graphemes.length / 2);

	while (middleIndex > 0 && WHITESPACE_AND_PUNCTUATION_REGEX.test(graphemes[middleIndex])) {
		middleIndex--;
	}

	return middleIndex;
}

function setCssVariables(options: HighlightOptions) {
	const root = document.documentElement;

	if (!options.isEnabled) {
		root.style.removeProperty(CSS_VAR_HIGHLIGHT_COLOR);
		root.style.removeProperty(CSS_VAR_FOCAL_GUIDES_COLOR);
		root.style.removeProperty(CSS_VAR_FOCAL_GUIDES_SIZE);
		root.style.removeProperty(CSS_VAR_FOCAL_RULER_COLOR);
		root.style.removeProperty(CSS_VAR_FOCAL_RULER_SIZE);
		root.style.removeProperty(CSS_VAR_FOCAL_RULER_PADDING);
	}

	root.style.setProperty(CSS_VAR_HIGHLIGHT_COLOR, options.highlightColor || DEFAULT_HIGHLIGHT_COLOR);
	root.style.setProperty(CSS_VAR_FOCAL_GUIDES_COLOR, options.focalGuidesColor || DEFAULT_FOCAL_GUIDES_COLOR);
	root.style.setProperty(CSS_VAR_FOCAL_GUIDES_SIZE, `${options.focalGuidesSize || 0}px`);
	root.style.setProperty(CSS_VAR_FOCAL_RULER_COLOR, options.focalRulerColor || DEFAULT_FOCAL_RULER_COLOR);
	root.style.setProperty(CSS_VAR_FOCAL_RULER_SIZE, `${options.focalRulerSize || 0}px`);
	root.style.setProperty(
		CSS_VAR_FOCAL_RULER_PADDING,
		`${options.focalRulerPadding || DEFAULT_FOCAL_RULER_PADDING}px`,
	);
}
