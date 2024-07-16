import { describe, expect, it } from 'vitest';
import { tokenize } from '../src/tokenizer.ts';

describe('tokenizer', () => {
	it('should tokenize text', () => {
		expect(tokenize('Hello👋 world 😀')).toEqual(['Hello👋', 'world', '😀']);
	});

	it('should work with empty text', () => {
		expect(tokenize('')).toEqual([]);
	});

	it('should work with white spaces', () => {
		expect(tokenize('     ')).toEqual([]);
	});

	it('should work with multiple spaces between words', () => {
		expect(tokenize('Hello   world')).toEqual(['Hello', 'world']);
		expect(tokenize('Hello           world')).toEqual(['Hello', 'world']);
	});

	it('should handle leading and trailing spaces', () => {
		expect(tokenize('  Hello world  ')).toEqual(['Hello', 'world']);
	});

	it('should handle newlines', () => {
		expect(tokenize('Hello\nworld')).toEqual(['Hello', 'world']);
	});

	it('should handle multiple newlines', () => {
		expect(tokenize('Hello\n\nworld')).toEqual(['Hello', 'world']);
	});

	it('should handle tabs', () => {
		expect(tokenize('Hello\tworld')).toEqual(['Hello', 'world']);
	});

	it('should handle multiple tabs', () => {
		expect(tokenize('Hello\t\tworld')).toEqual(['Hello', 'world']);
	});

	it('should handle multiple tabs and newlines', () => {
		expect(tokenize('Hello\n\t\tworld')).toEqual(['Hello', 'world']);
	});

	it('should handle punctuation', () => {
		expect(tokenize('Hello, world!')).toEqual(['Hello,', 'world!']);
	});

	it('should handle numbers', () => {
		expect(tokenize('123 456')).toEqual(['123', '456']);
	});

	it('should handle mixed alphanumeric', () => {
		expect(tokenize('abc123 def456')).toEqual(['abc123', 'def456']);
	});

	it('should handle apostrophes', () => {
		expect(tokenize("don't won't")).toEqual(["don't", "won't"]);
	});

	it('should handle contractions', () => {
		expect(tokenize("I'll we've they're")).toEqual(["I'll", "we've", "they're"]);
	});

	it('should handle possessives', () => {
		expect(tokenize("John's book")).toEqual(["John's", 'book']);
	});

	it('should handle special characters', () => {
		expect(tokenize('Hello @world #hashtag $money %percent ^caret &and *star')).toEqual([
			'Hello',
			'@world',
			'#hashtag',
			'$money',
			'%percent',
			'^caret',
			'&and',
			'*star',
		]);
	});

	it('should handle emoji', () => {
		expect(tokenize('Hello 😊 world 🌍')).toEqual(['Hello', '😊', 'world', '🌍']);
	});

	it('should handle URLs', () => {
		expect(tokenize('Visit https://example.com')).toEqual(['Visit', 'https://example.com']);
	});

	it('should handle email address', () => {
		expect(tokenize('Contact user@example.com')).toEqual(['Contact', 'user@example.com']);
	});

	it('should handle mixed case', () => {
		expect(tokenize('HeLLo WoRLD')).toEqual(['HeLLo', 'WoRLD']);
	});

	it('should handle non-breaking space', () => {
		expect(tokenize('Hello\u00A0world')).toEqual(['Hello', 'world']);
	});

	it('should handle zero-width space', () => {
		expect(tokenize('Hello\u200Bworld')).toEqual(['Hello\u200Bworld']);
	});

	it('should handle multiple paragraphs', () => {
		expect(tokenize('First paragraph.\n\nSecond paragraph.')).toEqual([
			'First',
			'paragraph.',
			'Second',
			'paragraph.',
		]);
	});

	it('should handle quotation marks', () => {
		expect(tokenize('"Hello," she said.')).toEqual(['"Hello,"', 'she', 'said.']);
	});

	it('should handle parentheses', () => {
		expect(tokenize('Hello (world)')).toEqual(['Hello', '(world)']);
	});

	it('should handle multiple punctuation', () => {
		expect(tokenize('Hello!?!?')).toEqual(['Hello!?!?']);
	});

	it('should handle math expressions', () => {
		expect(tokenize('2+2=4')).toEqual(['2+2=4']);
	});

	it('should handle underscores', () => {
		expect(tokenize('hello_world')).toEqual(['hello_world']);
	});

	it('should handle mixed spaces and tabs', () => {
		expect(tokenize('Hello \t \t world')).toEqual(['Hello', 'world']);
	});
});
