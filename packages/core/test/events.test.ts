import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReader } from '../src/reader.ts';
import { createMockReader } from './__mocks__/reader.ts';

describe('events', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('adds a listener with the `on` method', () => {
		const mockSpy = vi.fn();
		reader.events.on('test', mockSpy);
		reader.events.emit('test');
		expect(mockSpy).toHaveBeenCalledTimes(1);
	});

	it('removes a listener with the `off` method', () => {
		const mockSpy = vi.fn();
		reader.events.on('test', mockSpy);
		reader.events.off('test', mockSpy);
		reader.events.emit('test');
		expect(mockSpy).not.toHaveBeenCalled();
	});

	it('calls all listeners with the `emit` method', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		const mockSpy3 = vi.fn();
		reader.events.on('test', mockSpy1);
		reader.events.on('test', mockSpy2);
		reader.events.on('test', mockSpy3);
		reader.events.emit('test');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).toHaveBeenCalledTimes(1);
		expect(mockSpy3).toHaveBeenCalledTimes(1);
	});

	it('passes arguments to the listeners when emitting an event', () => {
		const mockSpy = vi.fn();
		reader.events.on('test', mockSpy);
		reader.events.emit('test', 'arg1', 2, { key: 'value' });
		expect(mockSpy).toHaveBeenCalledWith('arg1', 2, { key: 'value' });
	});

	it('adds a one-time listener when the `once` option is set', () => {
		const mockSpy = vi.fn();
		reader.events.on('test', mockSpy, { once: true });
		reader.events.emit('test');
		reader.events.emit('test');
		expect(mockSpy).toHaveBeenCalledTimes(1);
	});

	it('does not call listeners for different event names', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		reader.events.on('test1', mockSpy1);
		reader.events.on('test2', mockSpy2);
		reader.events.emit('test1');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).not.toHaveBeenCalled();
	});

	it('clears all listeners when dispose is called', () => {
		const mockSpy = vi.fn();
		reader.events.on('test', mockSpy);
		reader.events.dispose();
		reader.events.emit('test');
		expect(mockSpy).not.toHaveBeenCalled();
	});

	it('handles multiple listeners for the same event', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		reader.events.on('test', mockSpy1);
		reader.events.on('test', mockSpy2);
		reader.events.emit('test');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).toHaveBeenCalledTimes(1);
	});

	it('does not throw an error when emitting an event with no listeners', () => {
		expect(() => reader.events.emit('nonexistent')).not.toThrow();
	});

	it('does not throw an error when removing a non-existent listener', () => {
		const mockSpy = vi.fn();
		expect(() => reader.events.off('test', mockSpy)).not.toThrow();
	});
});
