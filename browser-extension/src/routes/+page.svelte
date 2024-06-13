<script>
	import { Reader } from '$lib/components/reader';
	import { Parser } from '@librereader/parser-txt';

	const parser = new Parser('This is a demo of the LibreReader plain text parser 📝');
</script>

<Reader {parser} />
