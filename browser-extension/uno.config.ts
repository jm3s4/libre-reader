import extractorSvelte from '@unocss/extractor-svelte';
import { defineConfig, presetIcons, presetUno, transformerDirectives, transformerVariantGroup } from 'unocss';
import { presetLibreReaderThemes } from './src/themes';

export default defineConfig({
	content: {
		pipeline: {
			include: [/\.(vue|svelte|[jt]sx|mdx?|astro|elm|php|phtml|html|pcss)($|\?)/, 'src/**/*.{js,ts}'],
		},
	},
	theme: {
		container: {
			center: true,
			padding: '2rem',
		},
		fontSize: {
			h1: 'var(--font-size-h1)',
			h2: 'var(--font-size-h2)',
			h3: 'var(--font-size-h3)',
			h4: 'var(--font-size-h4)',
			h5: 'var(--font-size-h5)',
			h6: 'var(--font-size-h6)',
			body: 'var(--font-size-body)',
		},
	},
	extractors: [extractorSvelte()],
	presets: [
		presetUno(),
		presetIcons({
			scale: 'auto' as unknown as number,
			prefix: 'i-',
			warn: true,
			extraProperties: {
				display: 'inline-block',
				'vertical-align': 'middle',
			},
		}),
		presetLibreReaderThemes(),
	],
	transformers: [transformerDirectives(), transformerVariantGroup()],
});
