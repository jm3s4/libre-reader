import { beforeEach, describe, expect, it } from 'bun:test';
import { LibreReader } from '../src/reader.ts';
import type { LibreReaderChildNode } from '../src/readerNode.ts';
import { sleep } from '../src/sleep.ts';

describe('Reader', () => {
	let reader: LibreReader;
	let nodes: LibreReaderChildNode[];

	beforeEach(() => {
		nodes = [
			{ id: 'child_0', kind: 'text', value: 'Hello,' },
			{ id: 'child_1', kind: 'text', value: 'world!' },
			{ id: 'child_2', kind: 'text', value: 'This' },
			{ id: 'child_3', kind: 'text', value: 'is' },
			{ id: 'child_4', kind: 'text', value: 'a' },
			{ id: 'child_5', kind: 'text', value: 'test' },
			{ id: 'child_6', kind: 'text', value: 'for' },
			{ id: 'child_7', kind: 'text', value: 'librereader' },
			{ id: 'child_8', kind: 'text', value: 'reader' },
			{ id: 'child_9', kind: 'text', value: 'class.' },
		];

		reader = new LibreReader(nodes);
	});

	it('should return an empty array when the text is empty', () => {
		reader.nodes = [];
		expect(reader.nodes).toEqual([]);
	});

	it('should correctly handle the play and pause states', () => {
		reader.play();
		expect(reader.isPlaying).toBeTrue();
		expect(reader.isFinished).toBeFalse();

		reader.pause();
		expect(reader.isPlaying).toBeFalse();
		expect(reader.isFinished).toBeFalse();
	});

	it('should correctly handle the go to start state', () => {
		reader = new LibreReader(nodes, { spawnCheckpointAt: 3 });
		expect(reader.checkpoint).toBe(3);
		expect(reader.currentValue).toBe('is');
		expect(reader.isPlaying).toBeFalse();
		expect(reader.isFinished).toBeFalse();

		reader.goToStart();
		expect(reader.isPlaying).toBeFalse();
		expect(reader.isFinished).toBeFalse();
		expect(reader.checkpoint).toBe(0);
	});

	it('should correctly handle the go to end state', () => {
		reader.goToEnd();
		expect(reader.isPlaying).toBeFalse();
		expect(reader.isFinished).toBeTrue();
		expect(reader.checkpoint).toBeGreaterThan(0);
	});

	it('should correctly handle the next and prev states', () => {
		expect(reader.checkpoint).toBe(0);
		expect(reader.currentValue).toBe('Hello,');

		reader.next();
		expect(reader.currentNode).toEqual({ id: 'child_1', kind: 'text', value: 'world!' });
		expect(reader.checkpoint).toBe(1);
		expect(reader.currentValue).toBe('world!');

		reader.next();
		expect(reader.currentNode).toEqual({ id: 'child_2', kind: 'text', value: 'This' });
		expect(reader.checkpoint).toBe(2);
		expect(reader.currentValue).toBe('This');

		reader.prev();
		expect(reader.currentNode).toEqual({ id: 'child_1', kind: 'text', value: 'world!' });
		expect(reader.checkpoint).toBe(1);
		expect(reader.currentValue).toBe('world!');
	});

	it('should correctly handle the togglePlay state', () => {
		expect(reader.isPlaying).toBeFalse();

		reader.togglePlay();
		expect(reader.isPlaying).toBeTrue();

		reader.togglePlay();
		expect(reader.isPlaying).toBeFalse();

		reader.togglePlay();
		expect(reader.isPlaying).toBeTrue();
	});

	it('should correctly handle the toggleRepeat state', () => {
		reader.toggleRepeat();
		expect(reader.isRepeating).toBeTrue();

		reader.toggleRepeat();
		expect(reader.isRepeating).toBeFalse();
	});

	it('should correctly handle the toggleRepeat state', async () => {
		reader = new LibreReader([
			{ id: 'child_0', kind: 'text', value: 'Hello,' },
			{ id: 'child_1', kind: 'text', value: 'world!' },
		]);

		reader.toggleRepeat();
		reader.play();
		expect(reader.isPlaying).toBeTrue();
		expect(reader.isFinished).toBeFalse();
		reader.toggleRepeat();

		await sleep(100);
		expect(reader.isRepeating).toBeFalse();
		expect(reader.isFinished).toBeFalse();
	});

	it('should correctly handle the estimatedReadingTime', () => {
		reader.options.wordsPerMinute = 300;
		reader.options.wordsPerCycle = 1;
		expect(reader.estimatedReadingTime).toBe('0.04');
	});

	it('should correctly handle the play state with different wordsPerCycle', () => {
		reader.options.wordsPerCycle = 2;
		expect(reader.checkpoint).toBe(0);
		expect(reader.currentValue).toBe('Hello, world!');

		reader.next();
		expect(reader.currentNode).toEqual({ id: 'child_2', kind: 'text', value: 'This' });
		expect(reader.checkpoint).toBe(2);
		expect(reader.currentValue).toBe('This is');

		reader.next();
		expect(reader.currentNode).toEqual({ id: 'child_4', kind: 'text', value: 'a' });
		expect(reader.checkpoint).toBe(4);
		expect(reader.currentValue).toBe('a test');
	});

	it('should correctly spawn at a different checkpoint', () => {
		reader = new LibreReader(
			[
				{ id: 'child_0', kind: 'text', value: 'Hello,' },
				{ id: 'child_1', kind: 'text', value: 'world!' },
				{ id: 'child_2', kind: 'text', value: 'This' },
				{ id: 'child_3', kind: 'text', value: 'is' },
				{ id: 'child_4', kind: 'text', value: 'another' },
				{ id: 'child_5', kind: 'text', value: 'test.' },
			],
			{
				spawnCheckpointAt: 2,
			},
		);

		expect(reader.checkpoint).toBe(2);
		expect(reader.currentValue).toBe('This');
		reader.next();
		expect(reader.currentNode).toEqual({ id: 'child_3', kind: 'text', value: 'is' });
		expect(reader.checkpoint).toBe(3);
		expect(reader.currentValue).toBe('is');
	});
});
