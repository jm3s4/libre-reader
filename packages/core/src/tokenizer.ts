/**
 * Tokenizes a given text into words.
 *
 * @param text The input text to tokenize.
 * @returns An array of tokens (words).
 */
export function tokenize(text: string): string[] {
	return text.match(/\S+/g) || [];
}
