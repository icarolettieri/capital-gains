import {
	updateStateWithBuy,
	updateStateWithSell,
} from '../../../src/state/update.js';

describe('State Update Functions', () => {
	describe('updateStateWithBuy', () => {
		it('should add quantity to state on first buy', () => {
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };
			const result = updateStateWithBuy(100, 10, state);

			expect(result.quantity).toBe(100);
			expect(result.averagePrice).toBe(10);
			expect(result.accumulatedLoss).toBe(0);
		});

		it('should update quantity and average price on subsequent buy', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithBuy(50, 12, state);

			expect(result.quantity).toBe(150);
			expect(result.averagePrice).toBe(12);
			expect(result.accumulatedLoss).toBe(0);
		});

		it('should preserve accumulated loss', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: -5000,
			};
			const result = updateStateWithBuy(50, 15, state);

			expect(result.quantity).toBe(150);
			expect(result.averagePrice).toBe(15);
			expect(result.accumulatedLoss).toBe(-5000);
		});

		it('should handle large quantity buy', () => {
			const state = {
				quantity: 1000,
				averagePrice: 20,
				accumulatedLoss: 0,
			};
			const result = updateStateWithBuy(5000, 25, state);

			expect(result.quantity).toBe(6000);
			expect(result.averagePrice).toBe(25);
		});

		it('should handle decimal average price', () => {
			const state = {
				quantity: 100,
				averagePrice: 10.5,
				accumulatedLoss: 0,
			};
			const result = updateStateWithBuy(50, 12.75, state);

			expect(result.quantity).toBe(150);
			expect(result.averagePrice).toBe(12.75);
		});

		it('should not mutate original state', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const originalState = { ...state };
			updateStateWithBuy(50, 12, state);

			expect(state).toEqual(originalState);
		});

		it('should create new state object', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithBuy(50, 12, state);

			expect(result).not.toBe(state);
		});
	});

	describe('updateStateWithSell', () => {
		it('should reduce quantity on sell', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(50, 0, state);

			expect(result.quantity).toBe(50);
			expect(result.averagePrice).toBe(10);
			expect(result.accumulatedLoss).toBe(0);
		});

		it('should update accumulated loss', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(50, -5000, state);

			expect(result.quantity).toBe(50);
			expect(result.accumulatedLoss).toBe(-5000);
		});

		it('should preserve average price', () => {
			const state = {
				quantity: 100,
				averagePrice: 20,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(30, 0, state);

			expect(result.quantity).toBe(70);
			expect(result.averagePrice).toBe(20);
		});

		it('should handle sell all quantity', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(100, -2000, state);

			expect(result.quantity).toBe(0);
			expect(result.averagePrice).toBe(10);
			expect(result.accumulatedLoss).toBe(-2000);
		});

		it('should reset accumulated loss when profit covers loss', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: -5000,
			};
			const result = updateStateWithSell(50, 0, state);

			expect(result.accumulatedLoss).toBe(0);
		});

		it('should handle partial accumulated loss reduction', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: -10000,
			};
			const result = updateStateWithSell(50, -5000, state);

			expect(result.quantity).toBe(50);
			expect(result.accumulatedLoss).toBe(-5000);
		});

		it('should not mutate original state', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const originalState = { ...state };
			updateStateWithSell(50, -2000, state);

			expect(state).toEqual(originalState);
		});

		it('should create new state object', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(50, 0, state);

			expect(result).not.toBe(state);
		});

		it('should handle decimal accumulated loss', () => {
			const state = {
				quantity: 100,
				averagePrice: 10,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(50, -1234.56, state);

			expect(result.accumulatedLoss).toBe(-1234.56);
		});

		it('should handle large quantity sell', () => {
			const state = {
				quantity: 10000,
				averagePrice: 15,
				accumulatedLoss: 0,
			};
			const result = updateStateWithSell(5000, -10000, state);

			expect(result.quantity).toBe(5000);
			expect(result.averagePrice).toBe(15);
			expect(result.accumulatedLoss).toBe(-10000);
		});
	});
});
