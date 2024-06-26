<script lang="ts">
	import { Link } from '$lib/components/link';
	import { ResponsiveDialog } from '$lib/components/responsive-dialog';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { Upload } from '$lib/components/upload';
	import { downloadFile } from '$lib/tools/download';
	import type { LibreReaderParser } from '@libre-reader/core';
	import { Parser as ParserPdf } from '@libre-reader/parser-pdf';
	import { Parser as ParserTxt } from '@libre-reader/parser-txt';
	import mime from 'mime-types';
	import { toast } from 'svelte-sonner';

	type Props = {
		onParserInstance: (parser: LibreReaderParser) => void;
	};

	const { onParserInstance }: Props = $props();

	let open = $state(false);
	let files = $state<File[]>([]);

	function handleCancel() {
		open = false;
	}

	function handleSelect(uploadFiles: File[]) {
		for (const file of uploadFiles) {
			if (files.some((f) => f.name === file.name)) {
				continue;
			}

			files.push(file);
		}
	}

	function handleError(errors: string[]) {
		toast.info('Some files could not be uploaded', {
			description: errors.join(' — '),
			duration: 60 * 1000,
		});
	}

	function handleDownloadFile(file: File) {
		downloadFile(file);
	}

	function handleRemoveFile(file: File) {
		files = files.filter((f) => f !== file);
	}

	function handleReadFile(file: File) {
		const parsers = {
			txt: (ingest: string) => new ParserTxt(ingest),
			pdf: (ingest: ArrayBuffer) => new ParserPdf(ingest),
		};

		const ext = mime.extension(file.type) as keyof typeof parsers;
		if (!(ext && parsers[ext])) {
			return;
		}

		const fileReader = new FileReader();

		fileReader.onload = () => {
			const ingest = fileReader.result;
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			const parser = parsers[ext](ingest as any);

			onParserInstance(parser);

			open = false;
		};

		if (ext === 'txt') {
			fileReader.readAsText(file);
		} else if (ext === 'pdf') {
			fileReader.readAsArrayBuffer(file);
		}
	}
</script>

{#snippet title()}
	Instant document upload
{/snippet}

{#snippet description()}
	Effortlessly upload your documents to LibreReader library.
{/snippet}

{#snippet footer()}
	<Button
		variant="secondary"
		on:click="{handleCancel}"
	>
		Close
	</Button>
{/snippet}

<Button
	size="sm"
	on:click="{() => (open = true)}"
>
	<div class="i-carbon:play-filled"></div>
	Document
</Button>

<ResponsiveDialog
	bind:open
	{title}
	{description}
	{footer}
	closeOnOutsideClick="{false}"
>
	<Alert.Root class="flex gap-3">
		<div class="i-carbon:chat-bot size-6 shrink-0"></div>
		<Alert.Description>
			Rest assured, all parsing, processing, and storage are managed locally. Your files remain private and are
			never transmitted to any servers unless you opt to sync them using a plugin (<Link href="#"
				>See plugins</Link
			>).
		</Alert.Description>
	</Alert.Root>

	<Upload
		mimeTypes="{[
			'text/plain',
			'text/markdown',
			'text/html',
			'application/pdf',
			'application/epub+zip',
			'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
		]}"
		maxSize="{15 * 1024 * 1024}"
		allowsMultiple="{true}"
		onSelect="{handleSelect}"
		onError="{handleError}"
	/>

	{@render uploadedFiles()}
</ResponsiveDialog>

{#snippet uploadedFiles()}
	<ul class="min-w-0 flex flex-col gap-2">
		{#each files as file}
			<li
				class="bg-secondary flex flex-col sm:flex-row sm:items-center justify-between rounded gap-y-3 px-2 py-2"
			>
				<div class="min-w-0 flex items-center gap-2">
					<div class="i-carbon:document size-6 text-muted-foreground"></div>

					<div class="flex-1 min-w-0 leading-none sm:pr-6">
						<h4 class="text-sm font-medium truncate">
							{file.name}
						</h4>
						<small class="text-xs text-muted-foreground">
							{file.size}
						</small>
					</div>
				</div>

				<div class="flex items-center justify-end gap-2">
					<DropdownMenu.Root>
						<DropdownMenu.Trigger
							asChild
							let:builder
						>
							<Button
								builders="{[builder]}"
								variant="outline"
								size="sm"
							>
								<div class="i-carbon:list"></div>
							</Button>
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="end">
							<DropdownMenu.Item
								class="gap-2"
								on:click="{() => handleDownloadFile(file)}"
							>
								<div class="i-carbon:download"></div>
								Download
							</DropdownMenu.Item>
							<DropdownMenu.Item
								class="gap-2"
								on:click="{() => handleRemoveFile(file)}"
							>
								<div class="i-carbon:trash-can"></div>
								Remove
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
					<Button
						size="sm"
						on:click="{() => handleReadFile(file)}"
					>
						<div class="i-carbon:book"></div>
						Read
					</Button>
				</div>
			</li>
		{/each}
	</ul>
{/snippet}
