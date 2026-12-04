import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { validFormat, type NamedFormat } from './join';
import { PRO_UI } from './pro';
import type PdfQuoteJoinPlugin from './main';
import { helloSettingItems } from './hello/settings';

export interface PdfQuoteJoinSettings { formats: NamedFormat[] }
export const DEFAULT_SETTINGS: PdfQuoteJoinSettings = { formats: [] };
export function normalizeSettings(saved: unknown): PdfQuoteJoinSettings {
	if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return { formats: [] };
	const data = saved as { formats?: unknown };
	const formats: NamedFormat[] = [];
	if (Array.isArray(data.formats)) {
		for (const f of data.formats as unknown[]) {
			if (validFormat(f) && !formats.some((s) => s.name === f.name)) formats.push({ ...f });
			if (formats.length === 20) break;
		}
	}
	return { formats };
}
export class PdfQuoteJoinSettingTab extends PluginSettingTab {
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], public plugin: PdfQuoteJoinPlugin) { super(app, plugin); }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{ name: 'Callout format', desc: 'Select two complete adjacent callouts. Headers must contain local PDF wiki page links. Types and colors must match.' },
			{ name: 'Named formats (Pro)', desc: 'Save a header and a source line. Choose a format in the preview.', render: (setting) => { setting.addButton((button) => button.setButtonText('Manage formats').onClick(() => this.plugin.openFormats())); } },
			{
				name: 'Pro catalog value',
				visible: () => !this.plugin.pro || proNoticeKind(this.plugin.pro) === 'pitch',
				render: (setting: Setting) => {
					setting.settingEl.empty();
					renderProValueCard(setting.settingEl, {
						pluginId: 'pdf-quote-join',
						surface: 'settings',
						detail: PRO_UI.proSummary,
						proFeatures: [
							'Scan the active note to list all eligible adjacent PDF quote pairs',
							'Save up to 20 named formats with custom header and source line templates',
							'Switch between saved quote join formats directly from the preview',
						],
					});
				},
			},
			...(this.plugin.pro ? sponsorsSettingItems(this.plugin.pro, PRO_UI) : []),
		];
	}
}
