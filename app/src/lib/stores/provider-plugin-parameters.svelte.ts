import { map, type LibreReader, type PluginParameter, type ProviderPluginParameters } from 'librereader';

export class ProviderPluginParametersStore implements ProviderPluginParameters {
	#parameters = $state<Map<string, PluginParameter>>(new Map());

	get parameters() {
		return Array.from(this.#parameters.values());
	}

	getParameter<T extends PluginParameter = PluginParameter>(id: string): T | undefined {
		return this.#parameters.get(id) as T;
	}

	addParameter(parameter: PluginParameter) {
		if (this.#parameters.has(parameter.id)) {
			throw new Error(
				`A parameter with the id "${parameter.id}" already exists. Please use a unique id for your parameter.`,
			);
		}

		this.#parameters.set(parameter.id, parameter);
		this.#reassignMap();

		return {
			before: (beforeKey: string) => {
				this.#parameters = map.insertBefore(this.#parameters, {
					beforeKey,
					entryKey: parameter.id,
					entry: parameter,
				});
			},
			after: (afterId: string) => {
				this.#parameters = map.insertAfter(this.#parameters, {
					afterKey: afterId,
					entryKey: parameter.id,
					entry: parameter,
				});
			},
		};
	}

	updateParameter(id: string, parameter: Partial<Omit<PluginParameter, 'id'>>) {
		const parameterToUpdate = this.#parameters.get(id);
		if (!parameterToUpdate) {
			return;
		}

		this.#parameters.set(id, { ...parameterToUpdate, ...parameter } as PluginParameter);
		this.#reassignMap();
	}

	removeParameter(id: string) {
		this.#parameters.delete(id);
		this.#reassignMap();
	}

	moveParameter(id: string) {
		const parameter = this.#parameters.get(id);
		if (!parameter) {
			throw new Error(`Cannot find parameter with id "${id}".`);
		}

		return {
			before: (beforeId: string) => {
				this.removeParameter(id);
				this.addParameter(parameter).before(beforeId);
			},
			after: (afterId: string) => {
				this.removeParameter(id);
				this.addParameter(parameter).after(afterId);
			},
		};
	}

	clearParameters() {
		this.#parameters.clear();
		this.#reassignMap();
	}

	#reassignMap() {
		this.#parameters = new Map([...this.#parameters.entries()]);
	}
}

export function providePluginParameters() {
	return (reader: LibreReader) => {
		reader.providers.pluginParameters = new ProviderPluginParametersStore();
	};
}
