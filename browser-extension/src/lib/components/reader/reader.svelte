<script lang="ts">
	import { createReader, type LibreReader } from '@libre-reader/core';
	import { Parser } from '@libre-reader/parser-txt';
	import { onMount, setContext } from 'svelte';
	import ReaderControls from './reader-controls.svelte';
	import ReaderDisplay from './reader-display.svelte';
	import ReaderHeader from './reader-header.svelte';
	import ReaderProgress from './reader-progress.svelte';
	import ReaderUpload from './reader-upload.svelte';

	import pluginEssentials from '@libre-reader/plugin-essentials';
	import pluginMicropauses from '@libre-reader/plugin-micropauses';
	import pluginOrp from '@libre-reader/plugin-orp';
	import pluginZenMode from '@libre-reader/plugin-zen-mode';

	// TODO: i18n
	// const DEFAULT_WELCOME_MESSAGE = `
	// 	Welcome to LibreReader! This tool is a highly customizable, open-source, and 100% free RSVP-based
	// 	speed reader designed to enhance reading accessibility and enjoyment. LibreReader supports various formats,
	// 	including PDFs, EPUBs, MOBIs, and plain text, aiming to increase reading speed and comprehension. Key features
	// 	include a built-in local library that allows you to store reading materials locally with the option to synchronize
	// 	them with cloud storage providers through plugins. It offers a minimalistic interface for focused reading, dyslexic-friendly
	// 	fonts, plenty of themes, a plugin ecosystem, and advanced search for efficient information retrieval. Committed to your privacy,
	// 	LibreReader does not track users nor store any data, ensuring everything is kept secure on your device. Available as a Chrome
	// 	extension or as a web app. Happy reading! 😸
	// `;
	// const DEFAULT_WELCOME_MESSAGE = `
	// 	The "quick brown fox" jumps over the lazy dog! ¿Can you believe it? This sentence contains a few examples: a long word (containing), a comma, a period, quotation marks, an exclamation mark, and an interrogative mark. Furthermore, we have some uncommon punctuation – such as a semicolon; a colon: an ellipsis… and em-dashes–like–this. Don't forget about math symbols like #5 + 2×(6/3) = 9, as well as brackets [like these] and {braces}. Hopefully, this (challenging) paragraph covers all the cases you need to test the "micropauses" plugin.
	// `;
	const DEFAULT_WELCOME_MESSAGE = `
		Ha aumentado enormemente la expectativa de vida de aquellos de nosotros que vivimos en paises
		«avanzados», pero ha desestabilizado la sociedad, ha hecho la vida imposible, ha sometido a los seres
		humanos a indignidades, ha conducido a extender el sufrimiento psicológico (en el tercer mundo también el
		sufrimiento físico) y ha infligido un daño severo en el mundo natural. El continuo desarrollo de la tecnología
		empeorará la situación. Ciertamente someterá a los seres humanos a grandes indignidades e infligirá gran
		daño en el mundo natural, probablemente conducirá a un gran colapso social y al sufrimiento psicológico, y
		puede que conduzca al incremento del sufrimiento físico incluso en paises «avanzados».
		2. El sistema tecnológico-industrial puede sobrevivir o puede fracasar. Si sobrevive, PUEDE conseguir
		eventualmente un nivel bajo de sufrimiento físico y psicológico, pero sólo después de pasar a través de un
		periodo de ajuste largo y muy penoso y sólo con el coste permanente de reducir al ser humano y a otros
		muchos organismos vivos a productos de ingeniería y meros engranajes de la maquinaria social. Además, si
		el sistema sobrevive, las consecuencias serán inevitables: no hay modo de reformar o modificar el sistema
		así como prevenirlo de privar a la gente de libertad y autonomía.
		3. Si el sistema fracasa las consecuencias aún serán muy penosas. Pero cuanto más crezca el sistema más
		desastrosos serán los resultados de su fracaso, así que, si va a fracasar, será mejor que lo haga antes que
		después.
		4. Por eso nosotros abogamos por una revolución contra el sistema industrial. Esta revolución puede o no
		usar la violencia: puede ser súbita o puede ser un proceso relativamente gradual abarcando pocas décadas.
		No podemos predecir nada de eso. Pero sí delineamos de una forma general las medidas que aquellos que
		odian el sistema industrial deberían tomar para preparar el camino para una revolución contra esta forma de
		sociedad. No debe ser una revolución POLíTICA. Su objeto no será derribar gobiernos, sino las bases
		económicas y tecnológicas de la sociedad actual.
		5. En este artículo prestamos atención sólo a algunos de los acontecimientos negativos que han engordado
		demasiado con el sistema tecnológico-industrial. Además, mencionamos tales acontecimientos sólo
		brevemente o los ignoramos en su totalidad. Esto no quiere decir que observemos estos otros
		acontecimientos como triviales. Por razones prácticas, tenemos que limitar nuestras discusiones a áreas
		que no han recibido suficiente atención del público o en las cuales tenemos algo nuevo que decir. Por
		ejemplo, desde que están bien reveladas las tendencias ambientales y desérticas, hemos escrito muy poco
		sobre la degradación del medio o la destrucción de la naturaleza.salvaje, incluso aunque consideremos esto
		de gran importancia.
		LA PSICOLOGíA DEL IZQUIERDISMO MODERNO
		6. Casi todo el mundo estará de acuerdo en que vivimos en una sociedad profundamente molesta. Una de
		las manifestaciones más extendidas de la locura de nuestro mundo es el izquierdismo, así que una
		discusión sobre la psicología del izquierdismo nos puede servir de introducción al debate de los problemas
		de la sociedad moderna en general.
		7. Pero, ¿qué es el izquierdismo? Durante la primera mitad del siglo XX pudo ser prácticamente identificado
		con el socialismo. Hoy el movimiento está fragmentado y no está claro a quién se le puede llamar
		propiamente izquierdista. Cuando en este artículo hablamos de izquierdistas pensamos principalmente en
		socialistas, colectivistas, «políticamente correctos», feministas, activistas por los homosexuales y los
		discapacitados, activistas por los derechos de los animales. Pero no todos los que están asociados en uno
		de estos movimientos es un izquierdista. A lo que intentamos llegar es que no es tanto un movimiento o una
		ideología como un tipo psicológico, o, mejor dicho, una colección de tipos relacionados. Así, lo que
		queremos decir con «izquierdista» aparecerá con más claridad en el curso de la discusión de la psicología
		izquierdista. (También, ver párrafos 227-230).
		8. Incluso así, nuestra concepción quedará menos clara de lo que desearíamos, pero no parece haber
		ningún remedio para esto. Todo lo que intentamos hacer es indicar de una manera tosca y aproximada las
		dos tendencias psicológicas que creemos son las principales fuerzas conductoras del izquierdismo
		moderno. Con esto no pretendemos estar diciendo TODA la verdad. Además, nuestra discusión sólo se ciñe
		al izquierdismo moderno. Dejamos abierta la pregunta de con qué extensión puede ser aplicada al
		izquierdismo del siglo XIX y principios del XX.
	`;

	let displayContainer = $state<HTMLElement>();

	let reader = $state<LibreReader>();

	onMount(() => {
		const parser = new Parser(DEFAULT_WELCOME_MESSAGE);

		reader = createReader({
			parser,
			plugins: [pluginEssentials(), pluginOrp(), pluginMicropauses()],
		});

		setContext('reader', reader);

		return () => {
			reader?.dispose();
		};
	});

	$effect(() => {
		if (displayContainer && !reader?.pluginManager.get('zen-mode')) {
			reader?.pluginManager.load(pluginZenMode({ fullscreenElement: displayContainer }));
		}
	});
</script>

<div class="flex flex-col h-full overflow-hidden">
	{#if reader}
		<div class="h-full flex flex-col">
			<ReaderHeader>
				<ReaderUpload onParserInstance="{(parser) => reader?.rebootParser(parser)}" />
			</ReaderHeader>
			<div
				bind:this="{displayContainer}"
				class="flex-1 contents"
			>
				<ReaderDisplay />
			</div>
		</div>
		<ReaderProgress />
		<ReaderControls />
	{/if}
</div>
