import {
	parseOperationInput,
	parseTaxesOutput,
} from '../../../src/cli/parse.js';
import { OPERATION } from '../../../src/constants.js';

describe('Parse', () => {
	describe('parseOperationInput', () => {
		it('should parse buy operation correctly', () => {
			const input = {
				operation: 'buy',
				'unit-cost': 10.0,
				quantity: 100,
			};

			const result = parseOperationInput(input);

			expect(result).toEqual({
				type: OPERATION.BUY,
				quantity: 100,
				unitPrice: 10.0,
			});
		});

		it('should parse sell operation correctly', () => {
			const input = {
				operation: 'sell',
				'unit-cost': 20.0,
				quantity: 50,
			};

			const result = parseOperationInput(input);

			expect(result).toEqual({
				type: OPERATION.SELL,
				quantity: 50,
				unitPrice: 20.0,
			});
		});

		it('should convert quantity string to number', () => {
			const input = {
				operation: 'buy',
				'unit-cost': 15.5,
				quantity: '200',
			};

			const result = parseOperationInput(input);

			expect(result.quantity).toBe(200);
			expect(typeof result.quantity).toBe('number');
		});

		it('should convert unit-cost string to number', () => {
			const input = {
				operation: 'buy',
				'unit-cost': '25.75',
				quantity: 100,
			};

			const result = parseOperationInput(input);

			expect(result.unitPrice).toBe(25.75);
			expect(typeof result.unitPrice).toBe('number');
		});

		it('should handle large quantities', () => {
			const input = {
				operation: 'buy',
				'unit-cost': 10.0,
				quantity: 100000,
			};

			const result = parseOperationInput(input);

			expect(result.quantity).toBe(100000);
		});

		it('should handle decimal unit costs', () => {
			const input = {
				operation: 'sell',
				'unit-cost': 123.456,
				quantity: 500,
			};

			const result = parseOperationInput(input);

			expect(result.unitPrice).toBe(123.456);
		});

		it('should parse operation with zero quantity', () => {
			const input = {
				operation: 'buy',
				'unit-cost': 10.0,
				quantity: 0,
			};

			const result = parseOperationInput(input);

			expect(result.quantity).toBe(0);
		});

		it('should parse operation with zero unit cost', () => {
			const input = {
				operation: 'sell',
				'unit-cost': 0,
				quantity: 100,
			};

			const result = parseOperationInput(input);

			expect(result.unitPrice).toBe(0);
		});
	});

	describe('parseTaxesOutput', () => {
		it('should format single tax value', () => {
			const taxes = [0];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":0}]');
		});

		it('should format multiple tax values', () => {
			const taxes = [0, 10000, 0];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":0},{"tax":10000},{"tax":0}]');
		});

		it('should round tax values to 2 decimal places', () => {
			const taxes = [1234.56789, 9876.54321];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":1234.57},{"tax":9876.54}]');
		});

		it('should handle zero tax values', () => {
			const taxes = [0, 0, 0];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});

		it('should format large tax values', () => {
			const taxes = [80000, 60000];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":80000},{"tax":60000}]');
		});

		it('should handle decimal tax values with trailing zeros', () => {
			const taxes = [100.1, 200.0];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":100.1},{"tax":200}]');
		});

		it('should round correctly using toFixed', () => {
			const taxes = [1000.006, 2000.996];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":1000.01},{"tax":2001}]');
		});

		it('should round down when third decimal is < 5', () => {
			const taxes = [1000.004, 2000.994];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":1000},{"tax":2000.99}]');
		});

		it('should handle empty tax array', () => {
			const taxes = [];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[]');
		});

		it('should handle fractional tax values', () => {
			const taxes = [3000.0, 1000.0, 2400.0];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":3000},{"tax":1000},{"tax":2400}]');
		});

		it('should format tax with many decimal places correctly', () => {
			const taxes = [4230.76923076923];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":4230.77}]');
		});

		it('should handle very small tax values', () => {
			const taxes = [0.01, 0.99, 1.5];

			const result = parseTaxesOutput(taxes);

			expect(result).toBe('[{"tax":0.01},{"tax":0.99},{"tax":1.5}]');
		});
	});
});
