import { describe, expect, it } from 'vitest';

describe('MouseGesturesEnhancer', () => {
	it('should invert scroll direction', () => {
		expect(enhancer.options.mouse.isScrollInverted).toBe(false);
		enhancer.invertScroll();
		expect(enhancer.options.mouse.isScrollInverted).toBe(true);
	});

	it('should not attach scroll event listener if isScrollGesturesEnabled is false', () => {
		const addEventListenerSpy = spyOn(window, 'addEventListener');
		const removeEventListenerSpy = spyOn(window, 'removeEventListener');

		new KeyboardShortcutsEnhancer(reader, {
			mouse: {
				isScrollGesturesEnabled: false,
			},
		});

		expect(addEventListenerSpy).not.toHaveBeenCalledWith('wheel', expect.any(Function));

		addEventListenerSpy.mockRestore();
		removeEventListenerSpy.mockRestore();
	});
});
