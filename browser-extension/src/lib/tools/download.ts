import { browser } from '$app/environment';

type Options = {
	filename: string;
};

export function downloadFile(file: File, options?: Options) {
	if (!browser) {
		throw new Error('`download` is only supported in browser environments.');
	}

	const url = URL.createObjectURL(file);
	const a = document.createElement('a');
	a.href = url;
	a.download = options?.filename || file.name;
	document.body.append(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}
