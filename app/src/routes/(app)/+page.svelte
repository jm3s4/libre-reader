<script>
	import { Reader } from '$lib/components/reader';
	import { Parser } from '@librereader/parser-txt';

	// const parser = new Parser('This is a demo of the LibreReader plain text parser 📝');

	// const parser = new Parser(
	// 	'The story of Pinocchio teaches us about the importance of honesty, bravery, and selflessness. It shows us that these virtues are not just ideals, but practical pathways to the best possible life. They lead to respect, success, and happiness.',
	// );

	const parser = new Parser(
		'Once upon a time, in a faraway land, there was a tiny kingdom that was peaceful, prosperous, and rich in romance and tradition. Tucked away in the corner of the kingdom, there was a small village where a man named Geppetto lived. Geppetto was a carpenter who made wooden toys for the children of the village. One day, he made a wooden puppet and named it Pinocchio. He wished for the puppet to be a real boy. A fairy heard his wish and granted it. She added life to the puppet and told him that he could become a real boy if he proved himself to be brave, truthful, and unselfish.',
	);
</script>

<Reader {parser} />
