<script lang="ts">
	import DOMPurify from 'isomorphic-dompurify';

	type Props = {
		value: string;
		mode?: 'none' | 'single' | 'all';
		class?: string;
		highlightClass?: string;
	};

	let {
		value,
		mode = 'single',
		class: className = 'text-8xl leading-normal',
		highlightClass = 'text-primary',
	}: Props = $props();

	const highlightedValue = $derived.by(() => {
		if (mode === 'none') {
			return value;
		}

		if (mode === 'single') {
			return highlight(value);
		}

		if (mode === 'all') {
			return value
				.split(' ')
				.filter(Boolean)
				.map((word) => highlight(word))
				.join(' ');
		}
	});

	function highlight(value: string) {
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

		const first = value.substring(0, middleIndex);
		const last = value.substring(middleIndex + 1);
		return `${first}<span class="${highlightClass}">${middleChar}</span>${last}`;
	}
</script>

<span class="{className}">
	{@html DOMPurify.sanitize(highlightedValue || '')}
</span>
