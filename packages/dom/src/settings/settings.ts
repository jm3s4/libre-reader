import type { LibreReader, SettingsField } from '@libre-reader/core';
import type SlDialog from '@shoelace-style/shoelace/dist/components/dialog/dialog.component.d.ts';
import { type Hole, html, render, signal } from 'uhtml/preactive';
import { exportSettings } from '../internals/export-settings.ts';
import { importSettings } from '../internals/import-settings.ts';
import { resetSettings } from '../internals/reset-settings.ts';
import { FieldHelpText } from './field-help-text.ts';
import { resolveField } from './settings-field-resolver.ts';
export function mountSettings(reader: LibreReader, container: HTMLElement) {
	const { ctx, api } = reader;

	const settings = signal(api.settings?.getFields() ?? []);
	const isFullScreen = signal(false);

	const updateFields = () => {
		settings.value = api.settings?.getFields() ?? [];
	};

	ctx.subscribe(updateFields);
	reader.eventManager.on('provider:settings:add', updateFields);
	reader.eventManager.on('provider:settings:update', updateFields);
	reader.eventManager.on('provider:settings:move', updateFields);
	reader.eventManager.on('provider:settings:remove', updateFields);
	reader.eventManager.on('provider:settings:clear', updateFields);

	const createSettingsTemplate = (field: SettingsField): Hole | null => {
		return html`
			<div
				data-libre-reader-element="setting"
				data-libre-reader-Setting-type="${field.type}"
			>
				${resolveField(field, reader)} ${field.htmlHelpText ? FieldHelpText(field) : ''}
			</div>
		`;
	};

	const createSettingsTemplateGroup = (group: string, templates: Hole[]): Hole => {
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

	const processGroup = (group: string, groupSettingsFields: SettingsField[]): Hole[] => {
		const templates = groupSettingsFields
			.filter((field) => (field.if ? field.if(reader) : true))
			.map((field) => createSettingsTemplate(field))
			.filter(Boolean) as Hole[];

		if (group && templates.length) {
			return [createSettingsTemplateGroup(group, templates)];
		}

		return templates;
	};

	const groupSettingsFieldsByTab = (settings: SettingsField[]) => {
		return Object.groupBy(settings, (setting) => setting.tab ?? 'General');
	};

	const createTabPanel = (tabName: string, settings: SettingsField[]): Hole => {
		const groups = Object.groupBy(settings, (field) => field.group ?? '');
		const groupTemplates = Object.entries(groups).flatMap(([group, groupSettingsFields]) =>
			processGroup(group, groupSettingsFields ?? []),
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
			<sl-dialog
				data-libre-reader-element="settings-reset-dialog"
				label="Reset Settings"
			>
				Resetting all settings will permanently delete your current preferences. If you'd like to keep a copy of
				your current settings, choose the "Export Settings" option before resetting. Otherwise, proceed with
				caution as this action cannot be undone

				<sl-button
					slot="footer"
					@click="${() => {
						document.querySelector<SlDialog>('[data-libre-reader-element="settings-reset-dialog"]')?.hide();
					}}"
				>
					Cancel
				</sl-button>
				<sl-button
					slot="footer"
					variant="primary"
					@click="${() => resetSettings(reader)}"
				>
					Reset all settings
				</sl-button>
			</sl-dialog>

			<sl-drawer
				data-libre-reader-element="settings-drawer"
				data-libre-reader-settings-mode="${isFullScreen.value ? 'fullscreen' : 'overlay'}"
				label="Reader Settings"
				style=${isFullScreen.value ? '--size: 100%;' : '--size: 25rem;'}
				@sl-after-hide="${() => {
					isFullScreen.value = false;
					reader.ctx.update(() => ({ isFocused: true }));
				}}"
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
						<sl-button
							size="small"
							@click="${() => importSettings(reader)}"
						>
							<iconify-icon icon="carbon:document-import"></iconify-icon>
							Import
						</sl-button>
						<sl-button
							size="small"
							@click="${() => exportSettings(reader)}"
						>
							<iconify-icon icon="carbon:export"></iconify-icon>
							Export
						</sl-button>
						<sl-button
							size="small"
							@click="${() => {
								document
									.querySelector<SlDialog>('[data-libre-reader-element="settings-reset-dialog"]')
									?.show();
							}}"
						>
							<iconify-icon icon="carbon:reset"></iconify-icon>
							Reset
						</sl-button>
					</sl-button-group>
				</div>

				<sl-tab-group placement="${isFullScreen.value ? 'start' : 'top'}">
					${Object.keys(groupSettingsFieldsByTab(settings.value)).map(
						(tabName) => html`
							<sl-tab
								slot="nav"
								panel="${tabName.toLowerCase().replace(/\s+/g, '-')}"
							>
								${tabName}
							</sl-tab>
						`,
					)}
					${Object.entries(groupSettingsFieldsByTab(settings.value)).map(([tabName, tabSettings]) =>
						createTabPanel(tabName, tabSettings ?? []),
					)}
				</sl-tab-group>
			</sl-drawer>
		`,
	);
}
