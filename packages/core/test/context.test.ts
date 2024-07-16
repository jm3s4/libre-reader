import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from '../src/constants.ts';
import { type LibreReaderContextState, defaultState } from '../src/context.ts';
import type { LibreReaderNode } from '../src/node.ts';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { SettingsEntry } from '../src/settings.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { tokenize } from '../src/tokenizer.ts';
import { createMockStorage } from './__mocks__/storage.ts';
import { createMockWPC } from './__mocks__/wpc.ts';
import { createMockWPM } from './__mocks__/wpm.ts';

describe('context', () => {
	let mockStorage: ILibreReaderStorage;
	let nodes: LibreReaderNode[];
	let reader: LibreReader;
	let wpc: SettingsEntry;
	let wpm: SettingsEntry;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		wpc = createMockWPC();
		wpm = createMockWPM();
	});

	afterEach(() => {
		vi.clearAllMocks();

		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	describe('Constructor and Initialization', () => {
		it('should initialize with default state', async () => {
			reader = await createReader({
				inject: {
					storage: mockStorage,
				},
			});
			expect(reader.context.state).toEqual({
				checkpoint: 0,
				isFinished: true,
				isPlaying: false,
				isFocused: true,
				hasLoadedFirstNodes: false,
				hasLoadedAllNodes: false,
			});
		});

		it('should initialize with custom state if provided', async () => {
			const customState = {
				checkpoint: 5,
				isFinished: false,
				isPlaying: true,
				isFocused: false,
			};
			reader = await createReader({
				context: {
					initialState: customState,
				},
				inject: {
					storage: mockStorage,
				},
			});
			expect(reader.context.state).toMatchObject(customState);
		});
	});

	describe('Getters', () => {
		it('should return a snapshot of the state', () => {
			expect(reader.context.state).toMatchObject({
				...defaultState(),
				hasLoadedFirstNodes: true,
				hasLoadedAllNodes: true,
			});
		});

		it('should return a list of nodes', () => {
			expect(reader.context.nodesList).toEqual(new Map(nodes.map((node) => [node.id, node])));
		});

		it('should return default wordsPerMinute', () => {
			expect(reader.context.wordsPerMinute).toBe(DEFAULT_WPM);
		});

		it('should return default wordsPerCycle', () => {
			expect(reader.context.wordsPerCycle).toBe(DEFAULT_WPC);
		});

		it('should return correct firstNode', () => {
			expect(reader.context.firstNode).toEqual(nodes.at(0));
		});

		it('should return correct lastNode', () => {
			expect(reader.context.lastNode).toEqual(nodes.at(-1));
		});

		it('should return correct currentNode', () => {
			expect(reader.context.currentNode).toEqual(nodes.at(0));

			reader.goForward();
			expect(reader.context.currentNode).toEqual(nodes.at(1));

			reader.goForward();
			expect(reader.context.currentNode).toEqual(nodes.at(2));

			reader.goBackward();
			expect(reader.context.currentNode).toEqual(nodes.at(1));
		});

		it('should return correct currentText', () => {
			expect(reader.context.currentText).toBe('The');

			reader.goForward();
			expect(reader.context.currentText).toBe('quick');

			reader.goForward();
			expect(reader.context.currentText).toBe('brown');

			reader.goBackward();
			expect(reader.context.currentText).toBe('quick');
		});

		it('should return correct currentText with different wordsPerCycle', async () => {
			await reader.settings.addEntry(wpc);
			expect(reader.context.currentText).toBe('The');

			await reader.settings.updateEntry(WPC_ID, { value: 2 });
			expect(reader.context.currentText).toBe('The quick');

			await reader.settings.updateEntry(WPC_ID, { value: 3 });
			expect(reader.context.currentText).toBe('The quick brown');

			await reader.settings.updateEntry(WPC_ID, { value: 2 });
			reader.goForward();
			expect(reader.context.currentText).toBe('brown fox');
		});

		it('should calculate correct currentProgress', () => {
			expect(reader.context.currentProgress).toBe(0);

			reader.goForward();
			reader.goForward();
			reader.goForward();
			reader.goForward();
			expect(reader.context.currentProgress).toBe(50);

			reader.goToEnd();
			expect(reader.context.currentProgress).toBe(100);
		});

		it('should calculate correct remainingNodes', () => {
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

		it('should calculate correct readingTime', async () => {
			await reader.settings.addEntry(wpm);
			await reader.settings.updateEntry(WPM_ID, { value: 60 });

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
			it('should set the state correctly', async () => {
				await reader.context.set({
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

			it('should update storage when setting state', async () => {
				const checkpointBefore = await reader.storage.get('context', 'checkpoint');
				expect(checkpointBefore).toBe(0);

				await reader.context.set({
					checkpoint: 5,
					isFinished: false,
					isPlaying: true,
					isFocused: true,
					hasLoadedFirstNodes: true,
					hasLoadedAllNodes: false,
				});

				const checkpointAfter = await reader.storage.get('context', 'checkpoint');
				expect(checkpointAfter).toBe(5);
			});
		});

		describe('update', () => {
			it('should update the state correctly', async () => {
				await reader.context.update(() => ({ checkpoint: 5, isPlaying: true }));
				expect(reader.context.state).toMatchObject({ checkpoint: 5, isPlaying: true, isFocused: true });
			});

			it('should not update state if no changes are made', async () => {
				const initialState = { ...reader.context.state };
				await reader.context.update(() => ({}));
				expect(reader.context.state).toEqual(initialState);
			});

			it('should update isFinished when checkpoint reaches the end', async () => {
				const lastNodeIndex = reader.context.nodesList.size - 1;
				await reader.context.update(() => ({ checkpoint: lastNodeIndex }));
				expect(reader.context.state.isFinished).toBe(true);
			});

			it('should update storage when updating state', async () => {
				const checkpointBefore = await reader.storage.get('context', 'checkpoint');
				expect(checkpointBefore).toBe(0);

				await reader.context.update(() => ({ checkpoint: 5 }));

				const checkpointAfter = await reader.storage.get('context', 'checkpoint');
				expect(checkpointAfter).toBe(5);
			});
		});

		describe('reset', () => {
			it('should reset state to default values', async () => {
				await reader.context.set({
					checkpoint: 10,
					isFinished: false,
					isPlaying: true,
					isFocused: false,
					hasLoadedFirstNodes: true,
					hasLoadedAllNodes: true,
				});

				await reader.context.reset();

				expect(reader.context.state).toEqual(defaultState());
			});

			it('should update storage when resetting state', async () => {
				const checkpointBefore = await reader.storage.get('context', 'checkpoint');
				expect(checkpointBefore).toBe(0);

				await reader.context.update(() => ({ checkpoint: 5 }));

				const checkpointAfter = await reader.storage.get('context', 'checkpoint');
				expect(checkpointAfter).toBe(5);

				await reader.context.reset();

				const checkpointAfterReset = await reader.storage.get('context', 'checkpoint');
				expect(checkpointAfterReset).toBe(0);
			});
		});
	});

	describe('Node Management', () => {
		it('should get current nodes correctly', async () => {
			const currentNodesA = reader.context.getCurrentNodes();
			expect(currentNodesA).toHaveLength(1);
			expect(currentNodesA).toEqual(nodes.slice(0, 1));

			await reader.settings.addEntry(wpc);
			await reader.settings.updateEntry(WPC_ID, { value: 3 });
			const currentNodesB = reader.context.getCurrentNodes();
			expect(currentNodesB).toHaveLength(3);
			expect(currentNodesB).toEqual(nodes.slice(0, 3));

			const currentNodesC = reader.context.getCurrentNodes({ fromCheckpoint: 1 });
			expect(currentNodesC).toHaveLength(3);
			expect(currentNodesC).toEqual(nodes.slice(1, 4));
		});

		it('should get preceding nodes correctly', () => {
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

		it('should get preceding nodes correctly with increased words per cycle', async () => {
			await reader.settings.addEntry(wpc);
			await reader.settings.updateEntry(WPC_ID, { value: 3 });
			reader.goToEnd();

			const precedingNodesA = reader.context.getPrecedingNodes({ size: 3 });
			expect(precedingNodesA).toHaveLength(3);
			expect(precedingNodesA.map((node) => node.value).join(' ')).toEqual('over the lazy');

			reader.goBackward();
			const precedingNodesB = reader.context.getPrecedingNodes({ size: 3 });
			expect(precedingNodesB).toHaveLength(3);
			expect(precedingNodesB.map((node) => node.value).join(' ')).toEqual('brown fox jumps');
		});

		it('should get following nodes correctly', () => {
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

		it('should get following nodes correctly with increased words per cycle', async () => {
			await reader.settings.addEntry(wpc);
			await reader.settings.updateEntry(WPC_ID, { value: 3 });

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
		it('should notify subscribers when state is set', async () => {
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
			await reader.context.set(testState);
			expect(mockSubscriber).toHaveBeenCalledWith(testState);
		});

		it('should notify subscribers when state is updated', async () => {
			const mockSubscriber = vi.fn();
			reader.context.subscribe(mockSubscriber);
			await reader.context.update(() => ({ checkpoint: 5 }));
			expect(mockSubscriber).toHaveBeenCalledWith(expect.objectContaining({ checkpoint: 5 }));
		});

		it('should notify subscribers when state is reset', () => {
			const mockSubscriber = vi.fn();
			reader.context.subscribe(mockSubscriber);
			reader.context.reset();
			expect(mockSubscriber).toHaveBeenCalled();
		});

		it('should allow unsubscribing', async () => {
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
		it('should clear all data on dispose', () => {
			reader.context.dispose();

			expect(reader.context.state).toEqual(defaultState());
		});
	});
});
