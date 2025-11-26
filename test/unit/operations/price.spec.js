import {
	computeGainOrLoss,
	computeWeightedAveragePrice,
} from '../../../src/operations/price.js';

describe('Price Operations', () => {
	describe('computeWeightedAveragePrice', () => {
		it('should calculate weighted average for first purchase', () => {
			const result = computeWeightedAveragePrice(0, 0, 100, 10.0);

			expect(result).toBe(10.0);
		});

		it('should calculate weighted average for equal quantities and prices', () => {
			const result = computeWeightedAveragePrice(100, 10.0, 100, 20.0);

			// (100 * 10 + 100 * 20) / 200 = 15
			expect(result).toBe(15.0);
		});

		it('should calculate weighted average for different quantities', () => {
			const result = computeWeightedAveragePrice(10000, 10.0, 5000, 25.0);

			// (10000 * 10 + 5000 * 25) / 15000 = 15
			expect(result).toBe(15.0);
		});

		it('should calculate weighted average when new price is higher', () => {
			const result = computeWeightedAveragePrice(1000, 10.0, 500, 30.0);

			// (1000 * 10 + 500 * 30) / 1500 = 16.666...
			expect(result).toBeCloseTo(16.666666666666668);
		});

		it('should calculate weighted average when new price is lower', () => {
			const result = computeWeightedAveragePrice(1000, 20.0, 500, 10.0);

			// (1000 * 20 + 500 * 10) / 1500 = 16.666...
			expect(result).toBeCloseTo(16.666666666666668);
		});

		it('should handle same price as current average', () => {
			const result = computeWeightedAveragePrice(500, 15.0, 500, 15.0);

			expect(result).toBe(15.0);
		});

		it('should handle large quantities', () => {
			const result = computeWeightedAveragePrice(100000, 50.0, 50000, 25.0);

			// (100000 * 50 + 50000 * 25) / 150000 = 41.666...
			expect(result).toBeCloseTo(41.666666666666664);
		});

		it('should handle decimal prices', () => {
			const result = computeWeightedAveragePrice(1000, 10.5, 1000, 15.75);

			// (1000 * 10.5 + 1000 * 15.75) / 2000 = 13.125
			expect(result).toBe(13.125);
		});

		it('should handle small quantities', () => {
			const result = computeWeightedAveragePrice(1, 100.0, 1, 200.0);

			// (1 * 100 + 1 * 200) / 2 = 150
			expect(result).toBe(150.0);
		});

		it('should handle zero current quantity', () => {
			const result = computeWeightedAveragePrice(0, 0, 1000, 50.0);

			expect(result).toBe(50.0);
		});

		it('should calculate weighted average with very different quantities', () => {
			const result = computeWeightedAveragePrice(10, 100.0, 1000, 10.0);

			// (10 * 100 + 1000 * 10) / 1010 = 10.891...
			expect(result).toBeCloseTo(10.891089108910892);
		});

		it('should handle high precision decimal calculations', () => {
			const result = computeWeightedAveragePrice(5, 5000.0, 5, 15000.0);

			// (5 * 5000 + 5 * 15000) / 10 = 10000
			expect(result).toBe(10000.0);
		});

		it('should calculate weighted average for multiple sequential purchases', () => {
			// First purchase
			let avg = computeWeightedAveragePrice(0, 0, 1000, 10.0);
			expect(avg).toBe(10.0);

			// Second purchase
			avg = computeWeightedAveragePrice(1000, avg, 2000, 20.0);
			expect(avg).toBeCloseTo(16.666666666666668);

			// Third purchase
			avg = computeWeightedAveragePrice(3000, avg, 3000, 30.0);
			expect(avg).toBeCloseTo(23.333333333333332);
		});

		it('should handle adding quantity with zero price', () => {
			const result = computeWeightedAveragePrice(100, 10.0, 100, 0);

			// (100 * 10 + 100 * 0) / 200 = 5
			expect(result).toBe(5.0);
		});

		it('should handle very small decimal quantities', () => {
			const result = computeWeightedAveragePrice(0.5, 100.0, 0.5, 200.0);

			// (0.5 * 100 + 0.5 * 200) / 1 = 150
			expect(result).toBe(150.0);
		});
	});

	describe('computeGainOrLoss', () => {
		it('should calculate profit when unit price is higher than average', () => {
			const result = computeGainOrLoss(5000, 10.0, 20.0);

			// (20 - 10) * 5000 = 50000
			expect(result).toBe(50000);
		});

		it('should calculate loss when unit price is lower than average', () => {
			const result = computeGainOrLoss(5000, 10.0, 5.0);

			// (5 - 10) * 5000 = -25000
			expect(result).toBe(-25000);
		});

		it('should return zero when unit price equals average price', () => {
			const result = computeGainOrLoss(1000, 15.0, 15.0);

			expect(result).toBe(0);
		});

		it('should calculate small profit', () => {
			const result = computeGainOrLoss(100, 10.0, 11.0);

			// (11 - 10) * 100 = 100
			expect(result).toBe(100);
		});

		it('should calculate small loss', () => {
			const result = computeGainOrLoss(100, 10.0, 9.0);

			// (9 - 10) * 100 = -100
			expect(result).toBe(-100);
		});

		it('should handle large quantities', () => {
			const result = computeGainOrLoss(10000, 10.0, 50.0);

			// (50 - 10) * 10000 = 400000
			expect(result).toBe(400000);
		});

		it('should handle decimal prices', () => {
			const result = computeGainOrLoss(3000, 10.0, 20.0);

			// (20 - 10) * 3000 = 30000
			expect(result).toBe(30000);
		});

		it('should calculate gain with decimal average price', () => {
			const result = computeGainOrLoss(5000, 10.76923076923077, 15.0);

			// (15 - 10.76923076923077) * 5000 = 21153.84615384615
			expect(result).toBeCloseTo(21153.84615384615);
		});

		it('should calculate loss with decimal values', () => {
			const result = computeGainOrLoss(5000, 15.0, 10.76923076923077);

			// (10.76923076923077 - 15) * 5000 = -21153.84615384615
			expect(result).toBeCloseTo(-21153.84615384615);
		});

		it('should handle single unit transactions', () => {
			const result = computeGainOrLoss(1, 10.0, 20.0);

			expect(result).toBe(10);
		});

		it('should handle very small quantities', () => {
			const result = computeGainOrLoss(1, 5000.0, 4000.0);

			// (4000 - 5000) * 1 = -1000
			expect(result).toBe(-1000);
		});

		it('should handle high value stocks', () => {
			const result = computeGainOrLoss(10, 5000.0, 15000.0);

			// (15000 - 5000) * 10 = 100000
			expect(result).toBe(100000);
		});

		it('should calculate negative gain for high loss', () => {
			const result = computeGainOrLoss(5000, 10.0, 2.0);

			// (2 - 10) * 5000 = -40000
			expect(result).toBe(-40000);
		});

		it('should handle zero quantity', () => {
			const result = computeGainOrLoss(0, 10.0, 20.0);

			expect(result).toBe(0);
		});

		it('should calculate gain with precise decimal calculation', () => {
			const result = computeGainOrLoss(2000, 10.0, 20.0);

			// (20 - 10) * 2000 = 20000
			expect(result).toBe(20000);
		});

		it('should handle fractional quantities', () => {
			const result = computeGainOrLoss(0.5, 100.0, 150.0);

			// (150 - 100) * 0.5 = 25
			expect(result).toBe(25);
		});
	});
});
