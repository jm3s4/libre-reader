import { beforeEach, describe, expect, it, jest } from 'bun:test';
import { LibreReader, type LibreReaderHooks } from '../src/reader.ts';
import { sleep } from '../src/sleep.ts';

describe('Reader', () => {
	let reader: LibreReader;
	let hooks: LibreReaderHooks;

	beforeEach(() => {
		hooks = {
			onInit: jest.fn(),
			onPlay: jest.fn(),
			onPause: jest.fn(),
			onRepeat: jest.fn(),
			onGoToStart: jest.fn(),
			onGoToEnd: jest.fn(),
			onNext: jest.fn(),
			onPrev: jest.fn(),
			onFinish: jest.fn(),
			onTogglePlay: jest.fn(),
			onToggleRepeat: jest.fn(),
		};

		reader = new LibreReader(
			[
				{ id: 0, kind: 'paragraph', value: 'Hello,' },
				{ id: 1, kind: 'paragraph', value: 'world!' },
				{ id: 2, kind: 'paragraph', value: 'This' },
				{ id: 3, kind: 'paragraph', value: 'is' },
				{ id: 4, kind: 'paragraph', value: 'a' },
				{ id: 5, kind: 'paragraph', value: 'test' },
				{ id: 6, kind: 'paragraph', value: 'for' },
				{ id: 7, kind: 'paragraph', value: 'librereader' },
				{ id: 8, kind: 'paragraph', value: 'reader' },
				{ id: 9, kind: 'paragraph', value: 'class.' },
			],
			{ hooks },
		);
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
		reader = new LibreReader(
			[
				{ id: 0, kind: 'paragraph', value: 'Hello,' },
				{ id: 1, kind: 'paragraph', value: 'world!' },
				{ id: 2, kind: 'paragraph', value: 'This' },
				{ id: 3, kind: 'paragraph', value: 'is' },
				{ id: 4, kind: 'paragraph', value: 'a' },
				{ id: 5, kind: 'paragraph', value: 'test' },
			],
			{ spawnCheckpointAt: 3 },
		);
		expect(reader.checkpoint).toBe(3);
		expect(reader.value).toBe('is');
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
		expect(reader.value).toBe('Hello,');

		expect(reader.next()).toEqual({ id: 1, kind: 'paragraph', value: 'world!' });
		expect(reader.checkpoint).toBe(1);
		expect(reader.value).toBe('world!');

		expect(reader.next()).toEqual({ id: 2, kind: 'paragraph', value: 'This' });
		expect(reader.checkpoint).toBe(2);
		expect(reader.value).toBe('This');

		expect(reader.prev()).toEqual({ id: 1, kind: 'paragraph', value: 'world!' });
		expect(reader.checkpoint).toBe(1);
		expect(reader.value).toBe('world!');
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
		reader = new LibreReader(
			[
				{ id: 0, kind: 'paragraph', value: 'Hello,' },
				{ id: 1, kind: 'paragraph', value: 'world!' },
			],
			{
				hooks: {
					onRepeat: (reader) => {
						expect(reader.checkpoint).toBe(-1);
					},
				},
			},
		);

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
		expect(reader.value).toBe('Hello, world!');

		expect(reader.next()).toEqual({ id: 2, kind: 'paragraph', value: 'This' });
		expect(reader.checkpoint).toBe(2);
		expect(reader.value).toBe('This is');

		expect(reader.next()).toEqual({ id: 4, kind: 'paragraph', value: 'a' });
		expect(reader.checkpoint).toBe(4);
		expect(reader.value).toBe('a test');
	});

	it('should correctly spawn at a different checkpoint', () => {
		reader = new LibreReader(
			[
				{ id: 0, kind: 'paragraph', value: 'Hello,' },
				{ id: 1, kind: 'paragraph', value: 'world!' },
				{ id: 2, kind: 'paragraph', value: 'This' },
				{ id: 3, kind: 'paragraph', value: 'is' },
				{ id: 4, kind: 'paragraph', value: 'another' },
				{ id: 5, kind: 'paragraph', value: 'test.' },
			],
			{
				spawnCheckpointAt: 2,
				hooks: {
					onInit: (reader) => {
						expect(reader.checkpoint).toBe(2);
						expect(reader.value).toBe('This');
					},
				},
			},
		);

		expect(reader.next()).toEqual({ id: 3, kind: 'paragraph', value: 'is' });
		expect(reader.checkpoint).toBe(3);
		expect(reader.value).toBe('is');
	});

	// Hooks
	it('should call the onInit hook when the reader is initialized', () => {
		expect(hooks.onInit).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onPlay hook when the reader starts playing', () => {
		reader.play();
		expect(hooks.onPlay).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onPause hook when the reader pauses', () => {
		reader.pause();
		expect(hooks.onPause).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onRepeat hook when the reader repeats', () => {
		reader.toggleRepeat();
		reader.play().then(() => {
			expect(hooks.onRepeat).toHaveBeenCalledWith(expect.any(LibreReader));
		});
	});

	it('should call the onRestart hook when the reader restarts', () => {
		reader.goToStart();
		expect(hooks.onGoToStart).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onNext hook when the reader moves to the next node', () => {
		reader.next();
		expect(hooks.onNext).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onPrev hook when the reader moves to the previous node', () => {
		reader.next();
		reader.prev();
		expect(hooks.onPrev).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onFinish hook when the reader finishes', async () => {
		reader.nodes = [{ id: 0, kind: 'paragraph', value: 'Hello,' }];
		await reader.play();
		expect(hooks.onFinish).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onToggleRepeat hook when the reader toggles repeat', () => {
		reader.toggleRepeat();
		expect(hooks.onToggleRepeat).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should call the onTogglePlay hook when the reader toggles play', () => {
		reader.togglePlay();
		expect(hooks.onTogglePlay).toHaveBeenCalledWith(expect.any(LibreReader));
	});

	it('should correctly handle the on method', () => {
		const mockListener = jest.fn();
		reader.on('testEvent', mockListener);

		reader.emit('testEvent', 'testArg');
		expect(mockListener).toHaveBeenCalledWith('testArg');
	});

	it('should correctly handle the on method with multiple arguments', () => {
		const mockListener = jest.fn();
		reader.on('testEvent', mockListener);

		reader.emit('testEvent', 'testArg1', new Date(), true, { foo: 'bar' });
		expect(mockListener).toHaveBeenCalledWith('testArg1', new Date(), true, { foo: 'bar' });
	});

	it('should correctly handle multiple listeners for the same event', () => {
		const mockListener1 = jest.fn();
		const mockListener2 = jest.fn();
		const mockListener3 = jest.fn();

		reader.on('testEvent', mockListener1);
		reader.on('testEvent', mockListener2);
		reader.on('testEvent', mockListener3);

		reader.emit('testEvent', 'testArg');

		expect(mockListener1).toHaveBeenCalledWith('testArg');
		expect(mockListener2).toHaveBeenCalledWith('testArg');
		expect(mockListener3).toHaveBeenCalledWith('testArg');
	});

	it('should not call the listener after off is called', () => {
		const mockListener = jest.fn();

		reader.on('testEvent', mockListener);

		reader.off('testEvent', mockListener);

		reader.emit('testEvent', 'testArg');

		expect(mockListener).not.toHaveBeenCalled();
	});

	it('should only remove the specified listener when off is called', () => {
		const mockListener1 = jest.fn();
		const mockListener2 = jest.fn();

		reader.on('testEvent', mockListener1);
		reader.on('testEvent', mockListener2);

		reader.off('testEvent', mockListener1);

		reader.emit('testEvent', 'testArg');

		expect(mockListener1).not.toHaveBeenCalled();
		expect(mockListener2).toHaveBeenCalledWith('testArg');
	});

	it('should not throw an error when off is called for an event with no listeners', () => {
		expect(() => {
			reader.off('nonExistentEvent', () => undefined);
		}).not.toThrow();
	});

	it('should not throw an error when off is called for a listener that does not exist', () => {
		reader.on('testEvent', () => undefined);

		expect(() => {
			reader.off('testEvent', () => undefined);
		}).not.toThrow();
	});
});
