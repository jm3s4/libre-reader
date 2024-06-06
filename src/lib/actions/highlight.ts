import { afterUpdate, onMount } from 'svelte';

type HighlighOptions = {
	className: string;
};

export function highlight(node: HTMLElement, { className }: HighlighOptions) {
	let value = node.textContent || '';

	function update() {
		value = node.textContent || '';
		let middleIndex = Math.floor(value.length / 2);
		let middleChar = value[middleIndex] || '';

		// If the middle character is a space, decrement the index to get the previous character.
		if (middleChar.trim() === '') {
			middleIndex--;
			middleChar = value[middleIndex] || '';
		}

		// If the middle character is a punctuation character (such as . , ; ! ? etc.), decrement the index to get the previous character.
		if (/\p{P}/gu.test(middleChar.trim())) {
			middleIndex--;
			middleChar = value[middleIndex] || '';
		}

		const highlighted = `<span class="${className}">${middleChar}</span>`;
		node.innerHTML = value.substring(0, middleIndex) + highlighted + value.substring(middleIndex + 1);
	}

	onMount(update);
	afterUpdate(update);

	return {
		update,
		destroy() {
			// cleanup if necessary
		},
	};
}
