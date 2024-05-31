import type { TextNode, TextNodeId } from '$lib/types';
import { nanoid } from 'nanoid';
import type { Parser } from './parser';

export class PlaintextParser implements Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getTextNodes(): TextNode[] {
		const words = this.#text.match(/\S+/g) || [];

		const textNodes: TextNode[] = words.map((word) => ({
			_id: '',
			get id(): TextNodeId {
				if (!this._id) {
					this._id = nanoid();
				}

				return this._id;
			},
			kind: 'paragraph',
			value: word,
		}));

		return textNodes;
	}
}
