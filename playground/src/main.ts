// import '@libre-reader/themes/libre.css';
import '@unocss/reset/tailwind.css';
import 'virtual:uno.css';
import './styles.css';

import {
	DB_STORE_CONTEXT,
	DB_STORE_SETTINGS,
	type StoreContextCheckpoint,
	type StoreSettingsEntry,
	createReader,
} from '@libre-reader/core';
import { mountReader, withControls, withProgress, withSettings } from '@libre-reader/dom';
import { Parser } from '@libre-reader/parser-txt';

import pluginBackup, { createBackupItem } from '@libre-reader/plugin-backup';
import pluginEssentials from '@libre-reader/plugin-essentials';
import pluginKeybindingsRecorder from '@libre-reader/plugin-keybindings-recorder';
import pluginMouseGestures from '@libre-reader/plugin-mouse-gestures';
import pluginOrp from '@libre-reader/plugin-orp';
import pluginZenMode from '@libre-reader/plugin-zen-mode';

const element = document.querySelector('#app') as HTMLDivElement;

const DEFAULT_WELCOME_MESSAGE = `
		La Revolución Industrial y sus consecuencias han sido un desastre para
		la raza humana. Han incrementado enormemente la esperanza de vida de
		quienes vivimos en países «avanzados», pero han desestabilizado la sociedad,
		han hecho la vida insatisfactoria, han sometido a los seres humanos a indignidades, han provocado sufrimiento psicológico global (y también sufrimiento físico en el Tercer Mundo) y han infligido daños severos a la naturaleza.
		El desarrollo perenne de la tecnología empeorará la situación. Sin duda someterá a los seres humanos a peores indignidades e infligirá mayores daños a la
		naturaleza, probablemente provocará mayores desestabilizaciones sociales y
		sufrimiento psicológico, y quizás incremente el sufrimiento físico, incluso en
		países «avanzados».
		2. El sistema tecnológico industrial quizás sobreviva o quizás colapse. Si
		sobrevive, quizás alcance, eventualmente, un bajo nivel de sufrimiento físico
		y psicológico, pero solo después de pasar por un largo y muy doloroso periodo de adaptación, y solo a costa de reducir de forma permanente a los seres
		humanos y a muchos otr0os organismos vivos a productos de ingeniería y simples engranajes de la máquina social. Además, si el sistema sobrevive, las
		consecuencias serán inevitables: ninguna reforma o modificación en el sistema evitará que despoje a la humanidad de su dignidad y de su autonomía.
		3. Si el sistema colapsa, las consecuencias serán igualmente muy
		dolorosas. Pero los daños que producirá el colapso del sistema serán proporcionales al tamaño de este; en consecuencia, si tiene que colapsar, será mejor
		que colapse más temprano que tarde.
		4. Por lo tanto, proponemos una revolución contra el sistema industrial.
		Esta revolución quizás use violencia o quizás no; quizás suceda de repente o
		quizás sea un proceso gradual que dura décadas. No podemos predecir nada
		de eso. Pero podemos delinear, de una forma muy general, las medidas que
		aquellos que odian al sistema industrial deberían tomar para preparar el
		camino hacia una revolución contra el sistema industrial. Esto no será una
		revolución política. Su objetivo es derrocar las bases económicas y tecnológicas de la sociedad actual, no al gobierno.
	`;

const parser = new Parser(DEFAULT_WELCOME_MESSAGE);

createReader({
	parser,
	plugins: [
		pluginEssentials(),
		pluginBackup({
			items: [
				createBackupItem<StoreContextCheckpoint>({
					label: 'Current progress',
					store: DB_STORE_CONTEXT,
					importCallback: async (reader, importedCheckpoint) => {
						reader.context.update(() => ({ checkpoint: importedCheckpoint }));
					},
				}),
				createBackupItem<StoreSettingsEntry>({
					label: 'Settings',
					store: DB_STORE_SETTINGS,
					importCallback: async (reader, importedEntry) => {
						await reader.settings.updateEntry(importedEntry.id, {
							value: importedEntry.value,
							metadata: importedEntry.metadata,
						});
					},
				}),
			],
		}),
		pluginMouseGestures(),
		pluginKeybindingsRecorder(),
		pluginOrp(),
	],
})
	.then((reader) => {
		mountReader(
			reader,
			{
				attachTo: document.querySelector('#app'),
			},
			[
				withSettings({
					sortTabsFn: (a, b) => {
						if (a.normalizedName === 'general') {
							return -1;
						}
						if (b.normalizedName === 'general') {
							return 1;
						}
						return a.normalizedName.localeCompare(b.normalizedName);
					},
				}),
				withProgress(),
				withControls(),
			],
		);

		reader.plugins.load(
			pluginZenMode({
				fullscreenElement: element.querySelector('[data-libre-reader-element="display"]'),
			}),
		);
	})
	.catch(console.error);
