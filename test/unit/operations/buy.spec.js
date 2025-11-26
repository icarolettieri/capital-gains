import { handleBuy } from '../../../src/operations/buy.js';

describe('Buy Operations', () => {
	describe('handleBuy', () => {
		it('should handle first buy operation with empty state', () => {
			const operation = { quantity: 100, unitPrice: 10.0 };
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(100);
			expect(result.newState.averagePrice).toBe(10.0);
			expect(result.newState.accumulatedLoss).toBe(0);
		});

		it('should always return zero tax', () => {
			const operation = { quantity: 1000, unitPrice: 50.0 };
			const state = { quantity: 500, averagePrice: 25.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			expect(result.tax).toBe(0);
		});

		it('should calculate weighted average price correctly', () => {
			const operation = { quantity: 5000, unitPrice: 25.0 };
			const state = { quantity: 10000, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			// (10000 * 10 + 5000 * 25) / 15000 = 15
			expect(result.newState.averagePrice).toBe(15.0);
			expect(result.newState.quantity).toBe(15000);
		});

		it('should update total quantity held', () => {
			const operation = { quantity: 2000, unitPrice: 20.0 };
			const state = { quantity: 1000, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			expect(result.newState.quantity).toBe(3000);
		});

		it('should preserve accumulated loss from state', () => {
			const operation = { quantity: 100, unitPrice: 15.0 };
			const state = {
				quantity: 50,
				averagePrice: 10.0,
				accumulatedLoss: -5000,
			};

			const result = handleBuy(operation, state);

			expect(result.newState.accumulatedLoss).toBe(-5000);
		});

		it('should handle buy with zero initial quantity', () => {
			const operation = { quantity: 500, unitPrice: 20.0 };
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: -1000 };

			const result = handleBuy(operation, state);

			expect(result.newState.quantity).toBe(500);
			expect(result.newState.averagePrice).toBe(20.0);
			expect(result.newState.accumulatedLoss).toBe(-1000);
		});

		it('should handle buy after all stocks were sold', () => {
			const operation = { quantity: 10000, unitPrice: 20.0 };
			const state = { quantity: 0, averagePrice: 10.0, accumulatedLoss: -5000 };

			const result = handleBuy(operation, state);

			expect(result.newState.quantity).toBe(10000);
			expect(result.newState.averagePrice).toBe(20.0);
			expect(result.newState.accumulatedLoss).toBe(-5000);
		});

		it('should handle multiple sequential buys', () => {
			let state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			// First buy
			let operation = { quantity: 1000, unitPrice: 10.0 };
			let result = handleBuy(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(1000);
			expect(state.averagePrice).toBe(10.0);

			// Second buy
			operation = { quantity: 2000, unitPrice: 20.0 };
			result = handleBuy(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(3000);
			expect(state.averagePrice).toBe(16.666666666666668);

			// Third buy
			operation = { quantity: 3000, unitPrice: 30.0 };
			result = handleBuy(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(6000);
			expect(state.averagePrice).toBeCloseTo(23.333333333333332);
		});

		it('should handle buy with decimal unit price', () => {
			const operation = { quantity: 1000, unitPrice: 15.75 };
			const state = { quantity: 1000, averagePrice: 10.5, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			// (1000 * 10.5 + 1000 * 15.75) / 2000 = 13.125
			expect(result.newState.averagePrice).toBe(13.125);
			expect(result.newState.quantity).toBe(2000);
		});

		it('should handle large quantities', () => {
			const operation = { quantity: 100000, unitPrice: 50.0 };
			const state = {
				quantity: 50000,
				averagePrice: 25.0,
				accumulatedLoss: 0,
			};

			const result = handleBuy(operation, state);

			// (50000 * 25 + 100000 * 50) / 150000 = 41.666...
			expect(result.newState.quantity).toBe(150000);
			expect(result.newState.averagePrice).toBeCloseTo(41.666666666666664);
		});

		it('should handle buy with same price as average', () => {
			const operation = { quantity: 500, unitPrice: 20.0 };
			const state = { quantity: 500, averagePrice: 20.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			expect(result.newState.quantity).toBe(1000);
			expect(result.newState.averagePrice).toBe(20.0);
		});

		it('should handle buy with higher price than average', () => {
			const operation = { quantity: 100, unitPrice: 30.0 };
			const state = { quantity: 100, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			// (100 * 10 + 100 * 30) / 200 = 20
			expect(result.newState.quantity).toBe(200);
			expect(result.newState.averagePrice).toBe(20.0);
		});

		it('should handle buy with lower price than average', () => {
			const operation = { quantity: 100, unitPrice: 5.0 };
			const state = { quantity: 100, averagePrice: 15.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			// (100 * 15 + 100 * 5) / 200 = 10
			expect(result.newState.quantity).toBe(200);
			expect(result.newState.averagePrice).toBe(10.0);
		});

		it('should handle single unit buy', () => {
			const operation = { quantity: 1, unitPrice: 100.0 };
			const state = { quantity: 1, averagePrice: 50.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			expect(result.newState.quantity).toBe(2);
			expect(result.newState.averagePrice).toBe(75.0);
		});

		it('should not modify original state object', () => {
			const operation = { quantity: 100, unitPrice: 20.0 };
			const state = {
				quantity: 100,
				averagePrice: 10.0,
				accumulatedLoss: -500,
			};
			const originalState = { ...state };

			handleBuy(operation, state);

			expect(state).toEqual(originalState);
		});

		it('should handle very small quantities', () => {
			const operation = { quantity: 1, unitPrice: 1000.0 };
			const state = {
				quantity: 10,
				averagePrice: 100.0,
				accumulatedLoss: 0,
			};

			const result = handleBuy(operation, state);

			// (10 * 100 + 1 * 1000) / 11 = 181.81...
			expect(result.newState.quantity).toBe(11);
			expect(result.newState.averagePrice).toBeCloseTo(181.81818181818182);
		});

		it('should handle complex weighted average calculation', () => {
			const operation = { quantity: 5, unitPrice: 15000.0 };
			const state = { quantity: 5, averagePrice: 5000.0, accumulatedLoss: 0 };

			const result = handleBuy(operation, state);

			// (5 * 5000 + 5 * 15000) / 10 = 10000
			expect(result.newState.quantity).toBe(10);
			expect(result.newState.averagePrice).toBe(10000.0);
		});
	});
});
