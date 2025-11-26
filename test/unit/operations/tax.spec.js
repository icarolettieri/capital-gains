import {
	calculateCapitalGainsTax,
	computeUpdatedAccumulatedLoss,
} from '../../../src/operations/tax.js';

describe('Tax Operations', () => {
	describe('calculateCapitalGainsTax', () => {
		it('should return zero tax for exempt operations (total <= 20000)', () => {
			const result = calculateCapitalGainsTax(500, 1000, 0);

			expect(result).toBe(0);
		});

		it('should return zero tax at exact exemption threshold', () => {
			const result = calculateCapitalGainsTax(1000, 20000, 0);

			expect(result).toBe(0);
		});

		it('should calculate tax for profitable operation above threshold', () => {
			const result = calculateCapitalGainsTax(50000, 100000, 0);

			// 20% of 50000 = 10000
			expect(result).toBe(10000);
		});

		it('should return zero tax when net gain is zero', () => {
			const result = calculateCapitalGainsTax(25000, 50000, -25000);

			expect(result).toBe(0);
		});

		it('should return zero tax when net gain is negative', () => {
			const result = calculateCapitalGainsTax(10000, 50000, -15000);

			expect(result).toBe(0);
		});

		it('should deduct accumulated loss from gain before calculating tax', () => {
			const result = calculateCapitalGainsTax(30000, 60000, -25000);

			// Net gain = 30000 - 25000 = 5000, tax = 1000
			expect(result).toBe(1000);
		});

		it('should calculate tax on large profit', () => {
			const result = calculateCapitalGainsTax(400000, 500000, 0);

			// 20% of 400000 = 80000
			expect(result).toBe(80000);
		});

		it('should handle zero gain', () => {
			const result = calculateCapitalGainsTax(0, 50000, 0);

			expect(result).toBe(0);
		});

		it('should handle loss operation (negative gain)', () => {
			const result = calculateCapitalGainsTax(-25000, 25000, 0);

			expect(result).toBe(0);
		});

		it('should calculate tax with decimal values', () => {
			const result = calculateCapitalGainsTax(21153.84615384615, 75000, 0);

			// 20% of 21153.84615384615 = 4230.76923076923
			expect(result).toBeCloseTo(4230.76923076923);
		});

		it('should handle partial loss deduction', () => {
			const result = calculateCapitalGainsTax(50000, 100000, -10000);

			// Net gain = 40000, tax = 8000
			expect(result).toBe(8000);
		});

		it('should return zero for exempt operation even with profit', () => {
			const result = calculateCapitalGainsTax(500, 1000, 0);

			expect(result).toBe(0);
		});

		it('should handle exact loss coverage', () => {
			const result = calculateCapitalGainsTax(20000, 50000, -20000);

			expect(result).toBe(0);
		});

		it('should calculate tax on small net gain', () => {
			const result = calculateCapitalGainsTax(10000, 50000, -9000);

			// Net gain = 1000, tax = 200
			expect(result).toBe(200);
		});

		it('should handle very large accumulated loss', () => {
			const result = calculateCapitalGainsTax(50000, 100000, -100000);

			expect(result).toBe(0);
		});

		it('should calculate correct tax rate (20%)', () => {
			const result = calculateCapitalGainsTax(100000, 200000, 0);

			expect(result).toBe(20000);
		});
	});

	describe('computeUpdatedAccumulatedLoss', () => {
		it('should accumulate loss when operation has loss', () => {
			const result = computeUpdatedAccumulatedLoss(-25000, 25000, 0);

			expect(result).toBe(-25000);
		});

		it('should add new loss to existing accumulated loss', () => {
			const result = computeUpdatedAccumulatedLoss(-15000, 30000, -10000);

			expect(result).toBe(-25000);
		});

		it('should preserve accumulated loss on exempt profit operation', () => {
			const result = computeUpdatedAccumulatedLoss(500, 1000, -5000);

			// Profit but exempt, keep accumulated loss
			expect(result).toBe(-5000);
		});

		it('should reset accumulated loss to zero when profit covers all loss', () => {
			const result = computeUpdatedAccumulatedLoss(30000, 60000, -25000);

			// Net gain = 5000 (positive), reset to 0
			expect(result).toBe(0);
		});

		it('should update accumulated loss when profit does not cover all loss', () => {
			const result = computeUpdatedAccumulatedLoss(10000, 50000, -20000);

			// Net gain = -10000 (negative)
			expect(result).toBe(-10000);
		});

		it('should handle exact loss coverage', () => {
			const result = computeUpdatedAccumulatedLoss(20000, 50000, -20000);

			// Net gain = 0, reset to 0
			expect(result).toBe(0);
		});

		it('should accumulate loss on exempt operation', () => {
			const result = computeUpdatedAccumulatedLoss(-5000, 20000, 0);

			expect(result).toBe(-5000);
		});

		it('should not reduce loss on exempt profit at threshold', () => {
			const result = computeUpdatedAccumulatedLoss(1000, 20000, -5000);

			// Exempt operation, preserve loss
			expect(result).toBe(-5000);
		});

		it('should handle zero gain with no accumulated loss', () => {
			const result = computeUpdatedAccumulatedLoss(0, 50000, 0);

			expect(result).toBe(0);
		});

		it('should handle large loss accumulation', () => {
			const result = computeUpdatedAccumulatedLoss(-40000, 10000, 0);

			expect(result).toBe(-40000);
		});

		it('should handle multiple losses accumulation', () => {
			let loss = computeUpdatedAccumulatedLoss(-40000, 10000, 0);
			expect(loss).toBe(-40000);

			loss = computeUpdatedAccumulatedLoss(20000, 40000, loss);
			expect(loss).toBe(-20000);

			loss = computeUpdatedAccumulatedLoss(20000, 40000, loss);
			expect(loss).toBe(0);
		});

		it('should preserve loss on small exempt profit', () => {
			const result = computeUpdatedAccumulatedLoss(100, 1000, -1000);

			expect(result).toBe(-1000);
		});

		it('should reset when large profit clears all losses', () => {
			const result = computeUpdatedAccumulatedLoss(100000, 200000, -50000);

			// Net gain = 50000 (positive), reset to 0
			expect(result).toBe(0);
		});

		it('should handle decimal loss values', () => {
			const result = computeUpdatedAccumulatedLoss(
				-21153.84615384615,
				30000,
				0,
			);

			expect(result).toBeCloseTo(-21153.84615384615);
		});

		it('should update loss when partial gain on non-exempt operation', () => {
			const result = computeUpdatedAccumulatedLoss(15000, 50000, -20000);

			// Net gain = -5000
			expect(result).toBe(-5000);
		});

		it('should handle zero accumulated loss with profit', () => {
			const result = computeUpdatedAccumulatedLoss(10000, 50000, 0);

			expect(result).toBe(0);
		});

		it('should handle negative gain with positive previous loss', () => {
			const result = computeUpdatedAccumulatedLoss(-10000, 30000, 0);

			expect(result).toBe(-10000);
		});

		it('should preserve loss on exempt operation at exact threshold', () => {
			const result = computeUpdatedAccumulatedLoss(5000, 20000, -10000);

			// Total = 20000 (exempt), preserve loss
			expect(result).toBe(-10000);
		});

		it('should handle complex scenario with partial coverage', () => {
			const result = computeUpdatedAccumulatedLoss(20000, 120000, -5000);

			// Net gain = 15000 (positive), reset to 0
			expect(result).toBe(0);
		});

		it('should accumulate very small losses', () => {
			const result = computeUpdatedAccumulatedLoss(-0.01, 100000, 0);

			expect(result).toBeCloseTo(-0.01);
		});
	});
});
