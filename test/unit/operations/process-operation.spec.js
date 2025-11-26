import { OPERATION } from '../../../src/constants.js';
import { processOperation } from '../../../src/operations/process-operation.js';

describe('Process Operation', () => {
	describe('processOperation', () => {
		it('should process buy operation', () => {
			const operation = { type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 };
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(100);
			expect(result.newState.averagePrice).toBe(10.0);
		});

		it('should process sell operation with no tax', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 50,
				unitPrice: 15.0,
			};
			const state = { quantity: 100, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(50);
		});

		it('should process sell operation with tax', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 5000,
				unitPrice: 20.0,
			};
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(10000);
			expect(result.newState.quantity).toBe(5000);
		});

		it('should delegate to handleBuy for buy operations', () => {
			const operation = {
				type: OPERATION.BUY,
				quantity: 5000,
				unitPrice: 25.0,
			};
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(15000);
			expect(result.newState.averagePrice).toBe(15.0);
		});

		it('should delegate to handleSell for sell operations', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 5000,
				unitPrice: 5.0,
			};
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(5000);
			expect(result.newState.accumulatedLoss).toBe(-25000);
		});

		it('should handle first buy operation from initial state', () => {
			const operation = {
				type: OPERATION.BUY,
				quantity: 10000,
				unitPrice: 10.0,
			};
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState).toEqual({
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			});
		});

		it('should handle sell with accumulated loss deduction', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 3000,
				unitPrice: 20.0,
			};
			const state = {
				quantity: 7000,
				averagePrice: 10.0,
				accumulatedLoss: -25000,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(1000);
			expect(result.newState.accumulatedLoss).toBe(0);
		});

		it('should process multiple sequential buy operations', () => {
			let state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			// First buy
			let operation = { type: OPERATION.BUY, quantity: 1000, unitPrice: 10.0 };
			let result = processOperation(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(1000);
			expect(state.averagePrice).toBe(10.0);

			// Second buy
			operation = { type: OPERATION.BUY, quantity: 2000, unitPrice: 20.0 };
			result = processOperation(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(3000);
			expect(state.averagePrice).toBeCloseTo(16.666666666666668);
		});

		it('should process alternating buy and sell operations', () => {
			let state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			// Buy
			let operation = {
				type: OPERATION.BUY,
				quantity: 10000,
				unitPrice: 10.0,
			};
			let result = processOperation(operation, state);
			state = result.newState;

			expect(state.quantity).toBe(10000);

			// Sell
			operation = { type: OPERATION.SELL, quantity: 5000, unitPrice: 20.0 };
			result = processOperation(operation, state);
			state = result.newState;

			expect(result.tax).toBe(10000);
			expect(state.quantity).toBe(5000);
		});

		it('should handle sell operation with loss', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 5000,
				unitPrice: 2.0,
			};
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.accumulatedLoss).toBe(-40000);
		});

		it('should process buy after sell', () => {
			let state = {
				quantity: 5000,
				averagePrice: 10.0,
				accumulatedLoss: -25000,
			};

			const operation = {
				type: OPERATION.BUY,
				quantity: 10000,
				unitPrice: 20.0,
			};
			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(15000);
			expect(result.newState.accumulatedLoss).toBe(-25000);
		});

		it('should handle exempt sell operation', () => {
			const operation = { type: OPERATION.SELL, quantity: 50, unitPrice: 15.0 };
			const state = { quantity: 100, averagePrice: 10.0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			// Total = 750 < 20000, exempt
			expect(result.tax).toBe(0);
			expect(result.newState.quantity).toBe(50);
		});

		it('should preserve state structure', () => {
			const operation = { type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 };
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			expect(result).toHaveProperty('newState');
			expect(result).toHaveProperty('tax');
			expect(result.newState).toHaveProperty('quantity');
			expect(result.newState).toHaveProperty('averagePrice');
			expect(result.newState).toHaveProperty('accumulatedLoss');
		});

		it('should handle large value operations', () => {
			const operation = {
				type: OPERATION.SELL,
				quantity: 10000,
				unitPrice: 50.0,
			};
			const state = {
				quantity: 10000,
				averagePrice: 10.0,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(80000);
			expect(result.newState.quantity).toBe(0);
		});

		it('should handle decimal values in operations', () => {
			const operation = {
				type: OPERATION.BUY,
				quantity: 1000,
				unitPrice: 15.75,
			};
			const state = {
				quantity: 1000,
				averagePrice: 10.5,
				accumulatedLoss: 0,
			};

			const result = processOperation(operation, state);

			expect(result.tax).toBe(0);
			expect(result.newState.averagePrice).toBe(13.125);
		});

		it('should not mutate input state', () => {
			const operation = { type: OPERATION.BUY, quantity: 100, unitPrice: 20.0 };
			const state = { quantity: 100, averagePrice: 10.0, accumulatedLoss: 0 };
			const originalState = { ...state };

			processOperation(operation, state);

			expect(state).toEqual(originalState);
		});

		it('should return undefined for unknown operation type', () => {
			const operation = { type: 'UNKNOWN', quantity: 100, unitPrice: 10.0 };
			const state = { quantity: 0, averagePrice: 0, accumulatedLoss: 0 };

			const result = processOperation(operation, state);

			expect(result).toBeUndefined();
		});
	});
});
