import { writable, derived } from 'svelte/store';

/**
 * Tracks the current anti-burn-in position offset (0–3).
 * Each value represents a 90° clockwise rotation of overlay elements:
 *   0 = default positions
 *   1 = rotated once  (clock → top-left, etc.)
 *   2 = rotated twice
 *   3 = rotated three times
 */
export const burnInOffsetStore = writable<number>(0);

/**
 * Pixel-shift positions used in OLED mode.
 * Each step moves overlays a few pixels in a circular pattern to spread wear across pixels.
 */
const PIXEL_SHIFT_POSITIONS = [
	{ x: 0, y: 0 },
	{ x: 6, y: 0 },
	{ x: 6, y: 6 },
	{ x: 0, y: 6 },
	{ x: -6, y: 6 },
	{ x: -6, y: 0 },
	{ x: -6, y: -6 },
	{ x: 0, y: -6 },
];

/** Tracks the current step index into PIXEL_SHIFT_POSITIONS. */
export const burnInShiftIndexStore = writable<number>(0);

/** Derived store exposing the current {x, y} pixel-shift offset. */
export const burnInShiftStore = derived(
	burnInShiftIndexStore,
	($index) => PIXEL_SHIFT_POSITIONS[$index % PIXEL_SHIFT_POSITIONS.length]
);
