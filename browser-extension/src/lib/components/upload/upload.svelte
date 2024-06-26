<script lang="ts">
	import { cn } from '$lib/utils';
	import mime from 'mime-types';
	import * as v from 'valibot';

	type Props = {
		mimeTypes?: `${string}/${string}`[];
		maxSize?: number;
		allowsMultiple?: boolean;
		onSelect?: (files: File[]) => void;
		onError?: (errors: string[]) => void;
	};

	const { mimeTypes, maxSize, allowsMultiple, onSelect, onError }: Props = $props();

	let isDragging = $state(false);

	let inputFile = $state<HTMLInputElement>();

	const schema = v.pipe(
		v.instance(File, 'File is required'),
		v.mimeType(mimeTypes ?? [], 'File type is not supported.'),
		v.maxSize(maxSize ?? 0, `File must be less than ${(maxSize ?? 0) / 1024 / 1024} MB.`),
	);

	function handleDragOver(event: DragEvent) {
		event.preventDefault();
		isDragging = true;
	}

	function handleDragLeave(event: DragEvent) {
		event.preventDefault();
		isDragging = false;
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		isDragging = false;
		const files = Array.from(event.dataTransfer?.files ?? []);
		processFiles(files);
	}

	function handleChange(event: Event) {
		const files = Array.from((event.target as HTMLInputElement).files ?? []);
		processFiles(files);
	}

	function processFiles(selectedFiles: File[]) {
		const errors: string[] = [];
		const validFiles: File[] = [];

		for (const file of selectedFiles) {
			const parseResult = v.safeParse(schema, file);
			if (!parseResult.success) {
				errors.push(...parseResult.issues.map((i) => i.message));
				continue;
			}

			validFiles.push(file);
		}

		if (errors.length > 0) {
			onError?.(errors);
		}

		onSelect?.(validFiles);
	}
</script>

<button
	class="{cn(
		'mt-2 p-4 text-center border-2 border-dashed rounded bg-white dark:bg-black/60 hover:border-primary/60',
		{
			'border-green bg-green/10!': isDragging,
		},
	)}"
	aria-dropeffect="copy"
	tabindex="0"
	ondragover="{handleDragOver}"
	ondragleave="{handleDragLeave}"
	ondrop="{handleDrop}"
	onclick="{() => inputFile?.click()}"
>
	<div class="i-carbon:cloud-upload size-8 mx-auto"></div>

	<div class="mt-4">
		<h3>Drag & drop your documents here or click to select files</h3>

		{#if mimeTypes?.length}
			<p class="text-sm text-muted-foreground">
				Supported: {mimeTypes.map((mimeType) => mime.extension(mimeType)).join(', ')}
			</p>
		{/if}

		<input
			bind:this="{inputFile}"
			class="hidden"
			type="file"
			multiple="{allowsMultiple}"
			accept="*.txt,*.pdf,*.docx,*.odt,*.html,*.md,*.epub"
			onchange="{handleChange}"
		/>
	</div>
</button>
