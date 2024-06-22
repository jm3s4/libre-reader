import { type DefaultTheme, defineConfig } from 'vitepress';

const nav = [
	{
		text: 'Users',
		link: '/users/what-is-libre-reader',
	},
	{
		text: 'Developers',
		items: [
			{
				text: 'Learn',
				link: '/developers/learn/',
			},
			{
				text: 'Contributing guide',
				link: 'https://github.com/jm2097/libre-reader/blob/master/CONTRIBUTING.md',
			},
			{
				text: 'Integrations',
				items: [
					{
						text: 'Providers system',
						link: '/developers/integrations/providers',
					},
					{
						text: 'Plugins system',
						link: '/developers/integrations/plugins',
					},
					{
						text: 'NPM Packages',
						link: '/developers/integrations/npm',
					},
				],
			},
		],
		activeMatch: '/developers/',
	},
	{
		text: 'Resources',
		items: [
			{
				text: 'Releases',
				link: 'https://github.com/jm2097/libre-reader/releases',
			},
			{
				text: 'Changelog',
				link: 'https://github.com/jm2097/libre-reader/blob/main/CHANGELOG.md',
			},
			{
				text: 'License',
				link: 'https://github.com/jm2097/libre-reader/blob/main/LICENSE',
			},
		],
	},
	{
		text: 'Chrome extension',
		link: 'https://chromewebstore.google.com/',
	},
	{
		text: 'Web playground',
		link: 'https://playground.libre-reader.com',
	},
] satisfies DefaultTheme.NavItem[];

const sidebar = {
	'/users/': [
		{ text: 'What is libre-reader?', link: '/users/what-is-libre-reader' },
		{
			text: 'Getting started',
			collapsed: false,
			items: [
				{
					text: 'Use web playground',
					link: '/users/getting-started/web-playground',
				},
				{
					text: 'Install Chrome extension',
					link: '/users/getting-started/install-chrome-extension',
				},
				{
					text: 'Customization',
					link: '/users/getting-started/customization',
				},
				{
					text: 'Usage',
					collapsed: true,
					items: [
						{ text: 'Web pages', link: '/users/getting-started/usage/web-pages' },
						{ text: 'PDF', link: '/users/getting-started/usage/pdf' },
						{ text: 'EPUB', link: '/users/getting-started/usage/epub' },
					],
				},
			],
		},
		{
			text: 'Plugins',
			collapsed: true,
			items: [
				{ text: 'Library', link: '/users/plugins/library/' },
				{ text: 'Zen Mode', link: '/users/plugins/zen-mode/' },
				{ text: 'Vim Mode', link: '/users/plugins/vim-mode/' },
			],
		},
		{
			text: 'Accessibility',
			collapsed: false,
			items: [
				{ text: 'Mouse navigation', link: '/users/accessibility/mouse-navigation/' },
				{ text: 'Keyboard navigation', link: '/users/accessibility/keyboard-navigation/' },
				{ text: 'Text-to-speech', link: '/users/accessibility/text-to-speech/' },
				{ text: 'High-contrast themes', link: '/users/accessibility/high-contrast-themes/' },
				{ text: 'Color blind themes', link: '/users/accessibility/color-blind-themes/' },
			],
		},
		{
			text: 'Ask a question',
			link: 'https://github.com/jm2097/libre-reader/issues/new?assignees=&labels=enhancement&projects=&template=feature-request.yaml&title=%5BFeature%5D%3A+',
		},
		{
			text: 'Request a feature',
			link: 'https://github.com/jm2097/libre-reader/issues/new?assignees=&labels=enhancement&projects=&template=feature-request.yaml&title=%5BFeature%5D%3A+',
		},
		{
			text: 'Report a bug',
			link: 'https://github.com/jm2097/libre-reader/issues/new?assignees=&labels=enhancement&projects=&template=feature-request.yaml&title=%5BFeature%5D%3A+',
		},
	],
	'/developers/': [
		{
			text: 'Learn',
			link: '/developers/learn/',
			items: [
				{
					text: 'Building blocks',
					collapsed: false,
					items: [
						{ text: 'Reader', link: '/developers/learn/building-blocks/reader/' },
						{ text: 'Parser', link: '/developers/learn/building-blocks/parser/' },
						{ text: 'Provider', link: '/developers/learn/building-blocks/provider/' },
						{ text: 'Plugin', link: '/developers/learn/building-blocks/plugin/' },
					],
				},
				{
					text: 'Setup environment',
					link: '/developers/learn/setup/',
				},
				{
					text: 'Deployment',
					link: '/developers/learn/deployment/',
				},
			],
		},
		{
			text: 'Integrations',
			collapsed: false,
			items: [
				{ text: 'Providers system', link: '/developers/integrations/providers/' },
				{ text: 'Plugins system', link: '/developers/integrations/plugins/' },
				{ text: 'NPM Packages', link: '/developers/integrations/npm/' },
			],
		},
	],
} satisfies DefaultTheme.SidebarMulti;

// https://vitepress.dev/reference/site-config
export default defineConfig({
	title: 'LibreReader',
	description: 'Speed reader for the web',
	lastUpdated: true,
	themeConfig: {
		nav,
		sidebar,
		footer: {
			message: 'Released under the MIT License.',
			copyright: 'Copyright © 2022-present Juan Mesa and contributors.',
		},
		search: {
			provider: 'local',
		},
		editLink: {
			pattern: 'https://github.com/jm2097/libre-reader/edit/master/docs/:path',
			text: 'Edit this page on GitHub',
		},
		socialLinks: [{ icon: 'github', link: 'https://github.com/jm2097/libre-reader' }],
	},
	// TODO: remove once the docs are complete
	ignoreDeadLinks: true,
});
