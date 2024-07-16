import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ILibreReaderHooks, createHooksFactory } from '../src/hooks.ts';

describe('hooks', () => {
	let hooks: ILibreReaderHooks;

	beforeEach(() => {
		const createHooks = createHooksFactory();
		hooks = createHooks();
	});

	afterEach(() => {
		hooks.dispose();
	});

	it('should add a listener with the on method', () => {
		const mockSpy = vi.fn();
		hooks.on('test', mockSpy);
		hooks.emit('test');
		expect(mockSpy).toHaveBeenCalledTimes(1);
	});

	it('should remove a listener with the off method', () => {
		const mockSpy = vi.fn();
		hooks.on('test', mockSpy);
		hooks.off('test', mockSpy);
		hooks.emit('test');
		expect(mockSpy).not.toHaveBeenCalled();
	});

	it('should emit an event and call all listeners', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		const mockSpy3 = vi.fn();
		hooks.on('test', mockSpy1);
		hooks.on('test', mockSpy2);
		hooks.on('test', mockSpy3);
		hooks.emit('test');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).toHaveBeenCalledTimes(1);
		expect(mockSpy3).toHaveBeenCalledTimes(1);
	});

	it('should pass arguments to the listeners when emitting an event', () => {
		const mockSpy = vi.fn();
		hooks.on('test', mockSpy);
		hooks.emit('test', 'arg1', 2, { key: 'value' });
		expect(mockSpy).toHaveBeenCalledWith('arg1', 2, { key: 'value' });
	});

	it('should add a one-time listener with the once option', () => {
		const mockSpy = vi.fn();
		hooks.on('test', mockSpy, { once: true });
		hooks.emit('test');
		hooks.emit('test');
		expect(mockSpy).toHaveBeenCalledTimes(1);
	});

	it('should not call listeners for different event names', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		hooks.on('test1', mockSpy1);
		hooks.on('test2', mockSpy2);
		hooks.emit('test1');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).not.toHaveBeenCalled();
	});

	it('should clear all listeners when dispose is called', () => {
		const mockSpy = vi.fn();
		hooks.on('test', mockSpy);
		hooks.dispose();
		hooks.emit('test');
		expect(mockSpy).not.toHaveBeenCalled();
	});

	it('should handle multiple listeners for the same event', () => {
		const mockSpy1 = vi.fn();
		const mockSpy2 = vi.fn();
		hooks.on('test', mockSpy1);
		hooks.on('test', mockSpy2);
		hooks.emit('test');
		expect(mockSpy1).toHaveBeenCalledTimes(1);
		expect(mockSpy2).toHaveBeenCalledTimes(1);
	});

	it('should not throw an error when emitting an event with no listeners', () => {
		expect(() => hooks.emit('nonexistent')).not.toThrow();
	});

	it('should not throw an error when removing a non-existent listener', () => {
		const mockSpy = vi.fn();
		expect(() => hooks.off('test', mockSpy)).not.toThrow();
	});
});
