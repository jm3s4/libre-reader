import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID } from '../src/constants.ts';
import { type LibreReaderContextState, defaultState } from '../src/context.ts';
import type { LibreReaderNode } from '../src/node.ts';
import type { LibreReader } from '../src/reader.ts';
import { tokenize } from '../src/tokenizer.ts';
import { createMockReader } from './__mocks__/reader.ts';
import { createMockWPC } from './__mocks__/wpc.ts';
import { createMockWPM } from './__mocks__/wpm.ts';

describe('context', () => {
	let nodes: LibreReaderNode[];
	let reader: LibreReader;

	beforeEach(async () => {
		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createMockReader({ nodes });
	});

	afterEach(async () => {
		vi.clearAllMocks();

		await reader.dispose();
	});

	describe('Constructor and Initialization', () => {
		it('initializes with the default state', async () => {
			reader = await createMockReader();
			expect(reader.context.state).toEqual(defaultState());
		});

		it('initializes with a custom state if provided', async () => {
			const customState = {
				checkpoint: 5,
				isFinished: false,
				isPlaying: true,
				isFocused: false,
			};
			reader = await createMockReader({
				context: {
					initialState: customState,
				},
			});
			expect(reader.context.state).toMatchObject(customState);
		});
	});

	describe('Getters', () => {
		it('returns a snapshot of the state', () => {
			expect(reader.context.state).toMatchObject({
				...defaultState(),
				hasLoadedFirstNodes: true,
				hasLoadedAllNodes: true,
			});
		});

		it('returns a list of nodes', () => {
			expect(reader.context.nodesList).toEqual(new Map(nodes.map((node) => [node.id, node])));
		});

		it('returns the default wordsPerMinute', () => {
			expect(reader.context.wordsPerMinute).toBe(DEFAULT_WPM);
		});

		it('returns the default wordsPerCycle', () => {
			expect(reader.context.wordsPerCycle).toBe(DEFAULT_WPC);
		});

		it('returns the firstNode', () => {
			expect(reader.context.firstNode).toEqual(nodes.at(0));
		});

		it('returns the lastNode', () => {
			expect(reader.context.lastNode).toEqual(nodes.at(-1));
		});

		it('returns the currentNode', () => {
			expect(reader.context.currentNode).toEqual(nodes.at(0));

			reader.goForward();
			expect(reader.context.currentNode).toEqual(nodes.at(1));

			reader.goForward();
			expect(reader.context.currentNode).toEqual(nodes.at(2));

			reader.goBackward();
			expect(reader.context.currentNode).toEqual(nodes.at(1));
		});

		it('returns the currentText', () => {
			expect(reader.context.currentText).toBe('The');

			reader.goForward();
			expect(reader.context.currentText).toBe('quick');

			reader.goForward();
			expect(reader.context.currentText).toBe('brown');

			reader.goBackward();
			expect(reader.context.currentText).toBe('quick');
		});

		it('returns the currentText with different wordsPerCycle', () => {
			reader.settings.addEntry(createMockWPC());
			expect(reader.context.currentText).toBe('The');

			reader.settings.updateEntry(WPC_ID, { value: 2 });
			expect(reader.context.currentText).toBe('The quick');

			reader.settings.updateEntry(WPC_ID, { value: 3 });
			expect(reader.context.currentText).toBe('The quick brown');

			reader.settings.updateEntry(WPC_ID, { value: 2 });
			reader.goForward();
			expect(reader.context.currentText).toBe('brown fox');
		});

		it('calculates the correct currentProgress', () => {
			expect(reader.context.currentProgress).toBe(0);

			reader.goForward();
			reader.goForward();
			reader.goForward();
			reader.goForward();
			expect(reader.context.currentProgress).toBe(50);

			reader.goToEnd();
			expect(reader.context.currentProgress).toBe(100);
		});

		it('calculates the correct remainingNodes', () => {
			expect(reader.context.remainingNodes).toBe(nodes.length - 1);

			reader.goForward();
			expect(reader.context.remainingNodes).toBe(nodes.length - 2);

			reader.goForward();
			expect(reader.context.remainingNodes).toBe(nodes.length - 3);

			reader.goBackward();
			expect(reader.context.remainingNodes).toBe(nodes.length - 2);

			reader.goToEnd();
			expect(reader.context.remainingNodes).toBe(0);
		});

		it('calculates the correct readingTime', async () => {
			reader.settings.addEntry(createMockWPM(60));

			nodes = new Array(60 + 1).fill(null).map((_, i) => ({ id: i, kind: 'text', value: 'Lorem' }));
			reader.loadNodes(nodes);
			expect(reader.context.readingTime).toBe(1);

			nodes = new Array(120 + 1).fill(null).map((_, i) => ({ id: i, kind: 'text', value: 'Lorem' }));
			reader.loadNodes(nodes);
			expect(reader.context.readingTime).toBe(2);

			nodes = new Array(180 + 1).fill(null).map((_, i) => ({ id: i, kind: 'text', value: 'Lorem' }));
			reader.loadNodes(nodes);
			expect(reader.context.readingTime).toBe(3);
		});
	});

	describe('State Management', () => {
		describe('set', () => {
			it('sets the state correctly', () => {
				reader.context.set({
					checkpoint: 10,
					isFinished: false,
					isPlaying: true,
					isFocused: true,
					hasLoadedFirstNodes: true,
					hasLoadedAllNodes: false,
				});
				expect(reader.context.state).toEqual({
					checkpoint: 10,
					isFinished: false,
					isPlaying: true,
					isFocused: true,
					hasLoadedFirstNodes: true,
					hasLoadedAllNodes: false,
				});
			});
		});

		describe('update', () => {
			it('updates the state correctly', async () => {
				reader.context.update(() => ({ checkpoint: 5, isPlaying: true }));
				expect(reader.context.state).toMatchObject({ checkpoint: 5, isPlaying: true, isFocused: true });
			});

			it('does not update state if no changes are made', async () => {
				const initialState = { ...reader.context.state };
				reader.context.update(() => ({}));
				expect(reader.context.state).toEqual(initialState);
			});

			it('updates isFinished when checkpoint reaches the end', async () => {
				const lastNodeIndex = reader.context.nodesList.size - 1;
				reader.context.update(() => ({ checkpoint: lastNodeIndex }));
				expect(reader.context.state.isFinished).toBe(true);
			});
		});

		describe('reset', () => {
			it('resets the state to the default value', () => {
				reader.context.set({
					checkpoint: 10,
					isFinished: false,
					isPlaying: true,
					isFocused: false,
					hasLoadedFirstNodes: true,
					hasLoadedAllNodes: true,
				});

				reader.context.reset();

				expect(reader.context.state).toEqual(defaultState());
			});
		});
	});

	describe('Node Management', () => {
		it('gets current nodes correctly', () => {
			const currentNodesA = reader.context.getCurrentNodes();
			expect(currentNodesA).toHaveLength(1);
			expect(currentNodesA).toEqual(nodes.slice(0, 1));

			reader.settings.addEntry(createMockWPC(3));

			const currentNodesB = reader.context.getCurrentNodes();
			expect(currentNodesB).toHaveLength(3);
			expect(currentNodesB).toEqual(nodes.slice(0, 3));

			const currentNodesC = reader.context.getCurrentNodes({ fromCheckpoint: 1 });
			expect(currentNodesC).toHaveLength(3);
			expect(currentNodesC).toEqual(nodes.slice(1, 4));
		});

		it('gets preceding nodes correctly', () => {
			reader.goToEnd();
			expect(reader.context.getPrecedingNodes()).toHaveLength(nodes.length - 1);

			reader.goBackward();
			const precedingNodesA = reader.context.getPrecedingNodes();
			expect(precedingNodesA).toHaveLength(nodes.length - 2);
			expect(precedingNodesA.map((node) => node.value).join(' ')).toEqual('The quick brown fox jumps over the');

			reader.goBackward();
			const precedingNodesB = reader.context.getPrecedingNodes();
			expect(precedingNodesB).toHaveLength(nodes.length - 3);
			expect(precedingNodesB.map((node) => node.value).join(' ')).toEqual('The quick brown fox jumps over');

			reader.goToStart();
			const precedingNodesC = reader.context.getPrecedingNodes();
			expect(precedingNodesC).toHaveLength(0);

			reader.goToEnd();
			const precedingNodesD = reader.context.getPrecedingNodes({ size: 3 });
			expect(precedingNodesD).toHaveLength(3);
			expect(precedingNodesD.map((node) => node.value).join(' ')).toEqual('over the lazy');
		});

		it('gets preceding nodes correctly with increased words per cycle', async () => {
			reader.settings.addEntry(createMockWPC(3));

			reader.goToEnd();

			const precedingNodesA = reader.context.getPrecedingNodes({ size: 3 });
			expect(precedingNodesA).toHaveLength(3);
			expect(precedingNodesA.map((node) => node.value).join(' ')).toEqual('over the lazy');

			reader.goBackward();
			const precedingNodesB = reader.context.getPrecedingNodes({ size: 3 });
			expect(precedingNodesB).toHaveLength(3);
			expect(precedingNodesB.map((node) => node.value).join(' ')).toEqual('brown fox jumps');
		});

		it('gets following nodes correctly', () => {
			expect(reader.context.getFollowingNodes()).toHaveLength(nodes.length - 1);

			reader.goForward();
			const followingNodesA = reader.context.getFollowingNodes();
			expect(followingNodesA).toHaveLength(nodes.length - 2);
			expect(followingNodesA.map((node) => node.value).join(' ')).toEqual('brown fox jumps over the lazy dog');

			reader.goForward();
			const followingNodesB = reader.context.getFollowingNodes();
			expect(followingNodesB).toHaveLength(nodes.length - 3);
			expect(followingNodesB.map((node) => node.value).join(' ')).toEqual('fox jumps over the lazy dog');

			reader.goToEnd();
			const followingNodesC = reader.context.getFollowingNodes();
			expect(followingNodesC).toHaveLength(0);

			reader.goToStart();
			const followingNodesD = reader.context.getFollowingNodes({ size: 3 });
			expect(followingNodesD).toHaveLength(3);
			expect(followingNodesD.map((node) => node.value).join(' ')).toEqual('quick brown fox');
		});

		it('gets following nodes correctly with increased words per cycle', async () => {
			reader.settings.addEntry(createMockWPC(3));

			const followingNodesA = reader.context.getFollowingNodes({ size: 3 });
			expect(followingNodesA).toHaveLength(3);
			expect(followingNodesA.map((node) => node.value).join(' ')).toEqual('fox jumps over');

			reader.goForward();
			const followingNodesB = reader.context.getFollowingNodes({ size: 3 });
			expect(followingNodesB).toHaveLength(3);
			expect(followingNodesB.map((node) => node.value).join(' ')).toEqual('the lazy dog');
		});
	});

	describe('Subscription', () => {
		it('notifies subscribers when state is set', () => {
			const testState: LibreReaderContextState = {
				checkpoint: 5,
				isPlaying: true,
				isFinished: false,
				isFocused: true,
				hasLoadedFirstNodes: false,
				hasLoadedAllNodes: false,
			};
			const mockSubscriber = vi.fn();
			reader.context.subscribe(mockSubscriber);
			reader.context.set(testState);
			expect(mockSubscriber).toHaveBeenCalledWith(testState);
		});

		it('notifies subscribers when state is updated', () => {
			const mockSubscriber = vi.fn();
			reader.context.subscribe(mockSubscriber);
			reader.context.update(() => ({ checkpoint: 5 }));

			expect(mockSubscriber).toHaveBeenCalledWith(expect.objectContaining({ checkpoint: 5 }));
		});

		it('notifies subscribers when state is reset', () => {
			const mockSubscriber = vi.fn();
			reader.context.subscribe(mockSubscriber);
			reader.context.reset();
			expect(mockSubscriber).toHaveBeenCalled();
		});

		it('allows unsubscribing', async () => {
			const mockSubscriber = vi.fn();
			const unsubscribe = reader.context.subscribe(mockSubscriber);
			unsubscribe();
			reader.context.update(() => ({ isPlaying: true }));
			reader.context.update(() => ({ isPlaying: true }));
			reader.context.update(() => ({ isPlaying: true }));
			expect(mockSubscriber).toHaveBeenCalledTimes(1); // Only called once for initial state
		});
	});

	describe('Disposal', () => {
		it('clears all data on dispose', () => {
			reader.context.dispose();

			expect(reader.context.state).toEqual(defaultState());
		});
	});
});
