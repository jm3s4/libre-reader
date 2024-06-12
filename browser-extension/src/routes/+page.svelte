<script>
	import { Reader } from '$lib/components/reader';
	import { Parser } from '@librereader/parser-txt';

	const parser = new Parser('Hello, World! This is a demo of LibreReader using the plain text parser. 😺');
</script>

<Reader {parser} />
