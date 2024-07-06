import type { LibreReader, Setting } from '@libre-reader/core';
import { type Hole, html, render, signal } from 'uhtml/preactive';
import { FieldHelpText } from './field-help-text.ts';
import { resolveField } from './settings-field-resolver.ts';

export function mountSettings(reader: LibreReader, container: HTMLElement) {
	const { ctx, api } = reader;

	const settings = signal(api.settings?.settings ?? []);
	const isFullScreen = signal(false);

	const updateSettings = () => {
		settings.value = api.settings?.settings ?? [];
	};

	ctx.subscribe(updateSettings);
	reader.eventManager.on('provider:settings:add', updateSettings);
	reader.eventManager.on('provider:settings:update', updateSettings);
	reader.eventManager.on('provider:settings:move', updateSettings);
	reader.eventManager.on('provider:settings:remove', updateSettings);
	reader.eventManager.on('provider:settings:clear', updateSettings);

	const createSettingTemplate = (param: Setting): Hole | null => {
		return html`
			<div
				data-libre-reader-element="setting"
				data-libre-reader-Setting-type="${param.type}"
			>
				${resolveField(param, reader)} ${param.htmlHelpText ? FieldHelpText(param) : ''}
			</div>
		`;
	};

	const createSettingTemplateGroup = (group: string, templates: Hole[]): Hole => {
		return html`
			<div
				data-libre-reader-element="settings-group"
				data-libre-reader-Setting-group="${group}"
			>
				<h3>${group}</h3>
				${templates}
			</div>
		`;
	};

	const processGroup = (group: string, groupSettings: Setting[]): Hole[] => {
		const templates = groupSettings
			.filter((param) => (param.if ? param.if(reader) : true))
			.map((param) => createSettingTemplate(param))
			.filter(Boolean) as Hole[];

		if (group && templates.length) {
			return [createSettingTemplateGroup(group, templates)];
		}

		return templates;
	};

	const groupSettingsByTab = (settings: Setting[]) => {
		return Object.groupBy(settings, (setting) => setting.tab ?? 'General');
	};

	const createTabPanel = (tabName: string, settings: Setting[]): Hole => {
		const groups = Object.groupBy(settings, (param) => param.group ?? '');
		const groupTemplates = Object.entries(groups).flatMap(([group, groupSettings]) =>
			processGroup(group, groupSettings ?? []),
		);

		return html`
			<sl-tab-panel name="${tabName.toLowerCase().replace(/\s+/g, '-')}">
				<div data-libre-reader-element="settings-tab">${groupTemplates}</div>
			</sl-tab-panel>
		`;
	};

	render(
		container,
		() => html`
			<sl-drawer
				data-libre-reader-element="settings-drawer"
				data-libre-reader-settings-mode="${isFullScreen.value ? 'fullscreen' : 'overlay'}"
				label="Reader Settings"
				style=${isFullScreen.value ? '--size: 100%;' : '--size: 25rem;'}
			>
				${
					isFullScreen.value
						? html`
							<sl-icon-button
								slot="header-actions"
								src="https://api.iconify.design/bi:fullscreen-exit.svg"
								@click="${() => {
									isFullScreen.value = false;
								}}"
							></sl-icon-button>
						`
						: html`
							<sl-icon-button
								slot="header-actions"
								src="https://api.iconify.design/bi:fullscreen.svg"
								@click="${() => {
									isFullScreen.value = true;
								}}"
							></sl-icon-button>
						`
				}

				<div data-libre-reader-element="settings-actions">
					<sl-button-group label="Settings actions">
						<sl-button size="small">
							<iconify-icon icon="carbon:document-import"></iconify-icon>
							Import
						</sl-button>
						<sl-button size="small">
							<iconify-icon icon="carbon:export"></iconify-icon>
							Export
						</sl-button>
						<sl-button size="small">
							<iconify-icon icon="carbon:reset"></iconify-icon>
							Reset
						</sl-button>
					</sl-button-group>
				</div>

				<sl-tab-group placement="${isFullScreen.value ? 'start' : 'top'}">
					${Object.keys(groupSettingsByTab(settings.value)).map(
						(tabName) => html`
							<sl-tab
								slot="nav"
								panel="${tabName.toLowerCase().replace(/\s+/g, '-')}"
								>${tabName}</sl-tab
							>
						`,
					)}
					${Object.entries(groupSettingsByTab(settings.value)).map(([tabName, tabSettings]) =>
						createTabPanel(tabName, tabSettings ?? []),
					)}
				</sl-tab-group>
			</sl-drawer>
		`,
	);
}
