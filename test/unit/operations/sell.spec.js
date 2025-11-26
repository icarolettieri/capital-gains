import { handleSell } from '../../../src/operations/sell.js';

describe('Sell Operations', () => {
	describe('handleSell', () => {
		it('should handle sell with no tax on exempt operation', () => {
			const operation = { quantity: 50, unitPrice: 15.0 };
			const state = { quantity: 100, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = handleSell(operation, state);

			// Total = 750 < 20000, exempt
			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(50);
			expect(result.newState.averagePrice).toBe(10.0);
		});

		it('should calculate tax on profitable operation', () => {
			const operation = { quantity: 5000, unitPrice: 20.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			// Profit = 50000, tax = 10000
			expect(result.tax).toBe(10000);
			expect(result.newState.quantity).toBe(5000);
		});

		it('should accumulate loss on losing operation', () => {
			const operation = { quantity: 5000, unitPrice: 5.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			// Loss = -25000
			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(-25000);
			expect(result.newState.quantity).toBe(5000);
		});

		it('should deduct accumulated loss from profit', () => {
			const operation = { quantity: 3000, unitPrice: 20.0 };
			const state = {
				quantity: 7000,
				averagePrice: 10.0,
				accumulatedLoss: -25000,
			};

			const result = handleSell(operation, state);

			// Profit = 30000, after loss deduction = 5000, tax = 1000
			expect(result.tax).toBe(1000);
			expect(result.newState.accumulatedLoss).toBe(0);
		});

		it('should handle sell at average price (no gain or loss)', () => {
			const operation = { quantity: 5000, unitPrice: 15.0 };
			const state = {
				quantity: 15000,
				averagePrice: 15.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(0);
			expect(result.newState.quantity).toBe(10000);
		});

		it('should update quantity after sell', () => {
			const operation = { quantity: 2000, unitPrice: 15.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			expect(result.newState.quantity).toBe(8000);
		});

		it('should preserve average price after sell', () => {
			const operation = { quantity: 1000, unitPrice: 20.0 };
			const state = {
				quantity: 5000,
				averagePrice: 12.5,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			expect(result.newState.averagePrice).toBe(12.5);
		});

		it('should handle sell of all stocks', () => {
			const operation = { quantity: 10000, unitPrice: 50.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			expect(result.tax).toBe(80000);
			expect(result.newState.quantity).toBe(0);
		});

		it('should handle large loss accumulation', () => {
			const operation = { quantity: 5000, unitPrice: 2.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			// Loss = (2 - 10) * 5000 = -40000
			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(-40000);
		});

		it('should handle multiple losses accumulation', () => {
			let state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			// First loss
			let operation = { quantity: 5000, unitPrice: 2.0 };
			let result = handleSell(operation, state);
			state = result.newState;

			expect(result.tax).toBe(0);
			expect(state.accumulatedLoss).toBe(-40000);

			// Second loss (exempt operation)
			operation = { quantity: 2000, unitPrice: 20.0 };
			result = handleSell(operation, state);
			state = result.newState;

			expect(result.tax).toBe(0);
			expect(state.accumulatedLoss).toBe(-20000);
		});

		it('should not pay tax on exempt profit operation', () => {
			const operation = { quantity: 100, unitPrice: 20.0 };
			const state = { quantity: 1000, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = handleSell(operation, state);

			// Total = 2000 < 20000, exempt
			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(0);
		});

		it('should accumulate loss even on exempt operation', () => {
			const operation = { quantity: 5, unitPrice: 4000.0 };
			const state = { quantity: 10, averagePrice: 5000.0, accumulatedLoss: 0 };

			const result = handleSell(operation, state);

			// Total = 20000, loss = -5000, exempt but accumulates loss
			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(-5000);
		});

		it('should handle high profit with large tax', () => {
			const operation = { quantity: 10000, unitPrice: 50.0 };
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			// Profit = 400000, tax = 80000
			expect(result.tax).toBe(80000);
		});

		it('should handle decimal prices', () => {
			const operation = { quantity: 5000, unitPrice: 15.0 };
			const state = {
				quantity: 13000,
				averagePrice: 10.76923076923077,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			// Profit with decimal average
			expect(result.tax).toBeCloseTo(4230.76923076923);
		});

		it('should handle profit that does not cover full loss', () => {
			const operation = { quantity: 1000, unitPrice: 25.0 };
			const state = {
				quantity: 6000,
				averagePrice: 10.0,
				accumulatedLoss: -20000,
			};

			const result = handleSell(operation, state);

			// Profit = 15000, after loss = -5000, no tax
			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(-5000);
		});

		it('should handle small quantity sell', () => {
			const operation = { quantity: 1, unitPrice: 20000.0 };
			const state = {
				quantity: 19,
				averagePrice: 10000.0,
				accumulatedLoss: -5000,
			};

			const result = handleSell(operation, state);

			// Total = 20000, profit = 10000, after loss = 5000, no tax (exempt at 20000)
			expect(result.tax).toBe(0);
		});

		it('should not mutate original state', () => {
			const operation = { quantity: 100, unitPrice: 20.0 };
			const state = {
				quantity: 1000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};
			const originalState = { ...state };

			handleSell(operation, state);

			expect(state).toEqual(originalState);
		});

		it('should handle consecutive profitable sells', () => {
			let state = {
				quantity: 15000,
				averagePrice: 15.0,
				accumulatedLoss: 0,
			};

			// First sell
			let operation = { quantity: 10000, unitPrice: 15.0 };
			let result = handleSell(operation, state);
			state = result.newState;

			expect(result.tax).toBe(0);
			expect(state.quantity).toBe(5000);

			// Second sell
			operation = { quantity: 5000, unitPrice: 25.0 };
			result = handleSell(operation, state);

			expect(result.tax).toBe(10000);
			expect(result.newState.quantity).toBe(0);
		});

		it('should handle complex loss deduction scenario', () => {
			const operation = { quantity: 10, unitPrice: 12000.0 };
			const state = {
				quantity: 14,
				averagePrice: 10000.0,
				accumulatedLoss: -5000,
			};

			const result = handleSell(operation, state);

			// Profit = (12000 - 10000) * 10 = 20000
			// After loss deduction = 20000 - 5000 = 15000, tax = 3000
			expect(result.tax).toBe(3000);
			expect(result.newState.accumulatedLoss).toBe(0);
		});

		it('should handle zero gain operation', () => {
			const operation = { quantity: 1000, unitPrice: 10.0 };
			const state = {
				quantity: 5000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = handleSell(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(0);
		});
	});
});
