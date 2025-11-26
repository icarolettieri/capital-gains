import { run } from '../../../src/cli/run.js';
import { OPERATION } from '../../../src/constants.js';

describe('Run', () => {
	it('should process single buy operation', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0]);
	});

	it('should process single sell operation with no tax', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 50, unitPrice: 15.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0]);
	});

	it('should calculate tax on profitable sell operation', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 20.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 10000]);
	});

	it('should handle loss operation without tax', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 5.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0]);
	});

	it('should deduct accumulated loss from future profit', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 5.0 },
			{ type: OPERATION.SELL, quantity: 3000, unitPrice: 20.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 1000]);
	});

	it('should handle weighted average price calculation', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.BUY, quantity: 5000, unitPrice: 25.0 },
			{ type: OPERATION.SELL, quantity: 10000, unitPrice: 15.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0]);
	});

	it('should process empty operations array', () => {
		const operations = [];

		const result = run(operations);

		expect(result).toEqual([]);
	});

	it('should process multiple buy operations', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 1000, unitPrice: 10.0 },
			{ type: OPERATION.BUY, quantity: 2000, unitPrice: 20.0 },
			{ type: OPERATION.BUY, quantity: 3000, unitPrice: 30.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0]);
	});

	it('should maintain state across multiple operations', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 5.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 10000, 0]);
	});

	it('should handle complex scenario with multiple buys and sells', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.BUY, quantity: 5000, unitPrice: 25.0 },
			{ type: OPERATION.SELL, quantity: 10000, unitPrice: 15.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 25.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0, 10000]);
	});

	it('should reset state for each run invocation', () => {
		const firstOperations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 20.0 },
		];

		const firstResult = run(firstOperations);

		const secondOperations = [
			{ type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 },
		];

		const secondResult = run(secondOperations);

		expect(firstResult).toEqual([0, 10000]);
		expect(secondResult).toEqual([0]);
	});

	it('should handle loss accumulation across multiple operations', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 2.0 },
			{ type: OPERATION.SELL, quantity: 2000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 2000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 1000, unitPrice: 25.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0, 0, 3000]);
	});

	it('should handle buy after selling all stocks', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 2.0 },
			{ type: OPERATION.SELL, quantity: 2000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 2000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 1000, unitPrice: 25.0 },
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 15.0 },
			{ type: OPERATION.SELL, quantity: 4350, unitPrice: 30.0 },
			{ type: OPERATION.SELL, quantity: 650, unitPrice: 30.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0, 0, 3000, 0, 0, 3700, 0]);
	});

	it('should handle large profit operations', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 10000, unitPrice: 50.0 },
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 10000, unitPrice: 50.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 80000, 0, 60000]);
	});

	it('should handle operations with decimal values', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10000, unitPrice: 5.0 },
			{ type: OPERATION.SELL, quantity: 2000, unitPrice: 10.0 },
			{ type: OPERATION.BUY, quantity: 5000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 5000, unitPrice: 15.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0, 4230.76923076923]);
	});

	it('should handle mixed profit and loss scenario', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 10, unitPrice: 5000.0 },
			{ type: OPERATION.SELL, quantity: 5, unitPrice: 4000.0 },
			{ type: OPERATION.BUY, quantity: 5, unitPrice: 15000.0 },
			{ type: OPERATION.BUY, quantity: 2, unitPrice: 4000.0 },
			{ type: OPERATION.BUY, quantity: 2, unitPrice: 23000.0 },
			{ type: OPERATION.SELL, quantity: 1, unitPrice: 20000.0 },
			{ type: OPERATION.SELL, quantity: 10, unitPrice: 12000.0 },
			{ type: OPERATION.SELL, quantity: 3, unitPrice: 15000.0 },
		];

		const result = run(operations);

		expect(result).toEqual([0, 0, 0, 0, 0, 0, 1000, 2400]);
	});

	it('should not mutate initial state', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 100, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 50, unitPrice: 20.0 },
		];

		run(operations);
		const secondResult = run(operations);

		// If state was mutated, second run would have different results
		expect(secondResult).toEqual([0, 0]);
	});

	it('should handle single operation', () => {
		const operations = [{ type: OPERATION.BUY, quantity: 1, unitPrice: 1.0 }];

		const result = run(operations);

		expect(result).toEqual([0]);
	});

	it('should process operations sequentially maintaining correct state', () => {
		const operations = [
			{ type: OPERATION.BUY, quantity: 1000, unitPrice: 10.0 },
			{ type: OPERATION.SELL, quantity: 500, unitPrice: 15.0 },
			{ type: OPERATION.BUY, quantity: 1000, unitPrice: 20.0 },
			{ type: OPERATION.SELL, quantity: 1000, unitPrice: 25.0 },
		];

		const result = run(operations);

		// First sell exempt (total 7500 < 20000), second sell has profit with new weighted avg
		expect(result).toEqual([0, 0, 0, 1666.6666666666665]);
	});
});
