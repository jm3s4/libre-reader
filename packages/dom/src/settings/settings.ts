import type { LibreReader, SettingsEntry } from '@libre-reader/core';
import { type Hole, html, render, signal } from 'uhtml/preactive';
import { EntryHelpText } from './entry-help-text.ts';
import { resolveEntry } from './settings-entry-resolver.ts';

type Tab = {
	name: string;
	normalizedName: string;
	content: Hole[];
};

export type SettingsConfig = {
	sortTabsFn?: (a: Tab, b: Tab) => number;
};

export function withSettings(config?: SettingsConfig) {
	return (reader: LibreReader, container: Element): void => {
		const settingsContainer = document.createElement('div');
		settingsContainer.setAttribute('data-libre-reader-element', 'settings');
		container.append(settingsContainer);
		mountSettings(reader, settingsContainer, config);
	};
}

function mountSettings(reader: LibreReader, container: HTMLElement, config?: SettingsConfig): void {
	const { context, events, settings } = reader;

	const settingsFields = signal(settings.getEntries());
	const isFullScreen = signal(false);
	const tabs = signal<Tab[]>([]);

	function createEntryTemplate(entry: SettingsEntry) {
		const elementType = `settings-entry-${entry.type || ''}`;
		return html`
			<div data-libre-reader-element="${elementType}">
				${resolveEntry(entry, reader)} ${'htmlHelpText' in entry ? EntryHelpText(entry) : ''}
			</div>
		`;
	}

	function createEntryGroupTemplate(group: string, entries: SettingsEntry[]) {
		const templates = entries.filter((entry) => (entry.if ? entry.if() : true)).map(createEntryTemplate);

		return group && templates.length
			? html`
					<div
						data-libre-reader-element="settings-group"
						data-libre-reader-Setting-group="${group}"
					>
						<h3>${group}</h3>
						${templates}
					</div>
				`
			: templates;
	}

	function createTabContent(entries: SettingsEntry[]) {
		const groups = Object.groupBy(entries, (entry) => entry.group ?? '');
		return Object.entries(groups).flatMap(([group, groupEntries]) =>
			createEntryGroupTemplate(group, groupEntries ?? []),
		);
	}

	function createTabs(): Tab[] {
		const groupedEntries = Object.groupBy(settingsFields.value, (entry) => entry.tab ?? 'General');
		return Object.entries(groupedEntries)
			.map(([tabName, tabEntries]) => ({
				name: tabName,
				normalizedName: tabName.toLowerCase().replace(/\s+/g, '-'),
				content: createTabContent(tabEntries ?? []),
			}))
			.toSorted(config?.sortTabsFn);
	}

	function updateEntries() {
		settingsFields.value = reader.settings.getEntries();

		tabs.value = createTabs();
	}

	function toggleFullScreen() {
		isFullScreen.value = !isFullScreen.value;
	}

	context.subscribe(updateEntries);
	events.on('settings:sync', updateEntries);
	events.on('settings:add', updateEntries);
	events.on('settings:update', updateEntries);
	events.on('settings:move', updateEntries);
	events.on('settings:delete', updateEntries);
	events.on('settings:clear', updateEntries);

	render(
		container,
		() => html`
			<sl-drawer
				data-libre-reader-element="settings-drawer"
				data-libre-reader-settings-mode="${isFullScreen.value ? 'fullscreen' : 'overlay'}"
				label="Reader Settings"
				style=${isFullScreen.value ? '--size: 100%;' : '--size: 25rem;'}
				@sl-hide=${() => {
					isFullScreen.value = false;
					context.update(() => ({ isFocused: true }));
				}}
			>
				<sl-icon-button
					slot="header-actions"
					src=${
						isFullScreen.value
							? 'https://api.iconify.design/bi:fullscreen-exit.svg'
							: 'https://api.iconify.design/bi:fullscreen.svg'
					}
					@click=${toggleFullScreen}
				></sl-icon-button>

				<sl-tab-group placement="${isFullScreen.value ? 'start' : 'top'}">
					${tabs.value.map(
						(tab) => html`
							<sl-tab
								slot="nav"
								panel="${tab.normalizedName}"
							>
								${tab.name}
							</sl-tab>
						`,
					)}
					${tabs.value.map(
						(tab) => html`
							<sl-tab-panel name="${tab.normalizedName}">
								<div data-libre-reader-element="settings-tab">${tab.content}</div>
							</sl-tab-panel>
						`,
					)}
				</sl-tab-group>
			</sl-drawer>
		`,
	);
}
