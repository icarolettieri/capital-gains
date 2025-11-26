import { initialState } from '../../../src/state/initial-state.js';

describe('Initial State', () => {
	it('should have zero quantity', () => {
		expect(initialState.quantity).toBe(0);
	});

	it('should have zero average price', () => {
		expect(initialState.averagePrice).toBe(0);
	});

	it('should have zero accumulated loss', () => {
		expect(initialState.accumulatedLoss).toBe(0);
	});

	it('should have all required properties', () => {
		expect(initialState).toHaveProperty('quantity');
		expect(initialState).toHaveProperty('averagePrice');
		expect(initialState).toHaveProperty('accumulatedLoss');
	});

	it('should match expected structure', () => {
		expect(initialState).toEqual({
			quantity: 0,
			averagePrice: 0,
			accumulatedLoss: 0,
		});
	});

	it('should be an object', () => {
		expect(typeof initialState).toBe('object');
		expect(initialState).not.toBeNull();
	});
});
