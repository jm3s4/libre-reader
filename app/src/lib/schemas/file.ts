import * as v from 'valibot';

type Options = {
	mimeTypes: `${string}/${string}`[];
	maxSize: number;
};

const defaults = (): Options => ({
	mimeTypes: [],
	maxSize: 5 * 1024 * 1024,
});

export const getFileSchema = (options?: Partial<Options>) => {
	const mergedOptions: Options = { ...defaults(), ...options };

	const schema = v.pipe(
		v.instance(File, 'File is required'),
		v.mimeType(mergedOptions.mimeTypes, 'File type is not supported.'),
		v.maxSize(mergedOptions.maxSize, `File must be less than ${mergedOptions.maxSize / 1024 / 1024} MB.`),
	);

	return schema;
};
