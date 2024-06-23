import { describe, expect, it } from 'vitest';
import { Parser } from '../src/index.ts';

describe('Parser', () => {
	describe('constructor', () => {
		it('should create a Parser instance', () => {
			const parser = new Parser('Hello world');
			expect(parser).toBeInstanceOf(Parser);
		});
	});

	describe('getNode', () => {
		it('should yield text nodes for each word', () => {
			const parser = new Parser('Hello world');
			const nodes = Array.from(parser.getNode());

			expect(nodes).toHaveLength(2);
			expect(nodes[0]).toEqual({ kind: 'text', page: 1, value: 'Hello' });
			expect(nodes[1]).toEqual({ kind: 'text', page: 1, value: 'world' });
		});

		it('should handle empty input', () => {
			const parser = new Parser('');
			const nodes = Array.from(parser.getNode());
			expect(nodes).toHaveLength(0);
		});
	});

	describe('getMetadata', () => {
		it('should return correct word count after parsing', () => {
			const parser = new Parser('Hello world');
			Array.from(parser.getNode());
			expect(parser.getMetadata()).toEqual({ wordCount: 2 });
		});

		it('should return zero word count for empty input', () => {
			const parser = new Parser('');
			Array.from(parser.getNode());
			expect(parser.getMetadata()).toEqual({ wordCount: 0 });
		});

		it('should count words correctly with punctuation', () => {
			const parser = new Parser('Hello, world! How are you?');
			Array.from(parser.getNode());
			expect(parser.getMetadata()).toEqual({ wordCount: 5 });
		});
	});
});
