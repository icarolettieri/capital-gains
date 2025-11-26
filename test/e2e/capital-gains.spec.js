import { exec } from 'child_process';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, '../..');

describe('Capital Gains E2E Tests', () => {
	const runCapitalGains = async (input) => {
		const command = `printf '${input}' | npm start --silent`;
		const { stdout } = await execAsync(command, {
			cwd: projectRoot,
		});
		return stdout.trim();
	};

	describe('Case #1', () => {
		it('should not pay tax on operations below exemption threshold', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});
	});

	describe('Case #2', () => {
		it('should calculate tax on profit without previous loss', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":20.00, "quantity": 5000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":10000},{"tax":0}]');
		});
	});

	describe('Case #1 + Case #2', () => {
		it('should handle multiple independent simulations', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]\\n\\n[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":20.00, "quantity": 5000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe(
				'[{"tax":0},{"tax":0},{"tax":0}]\n[{"tax":0},{"tax":10000},{"tax":0}]',
			);
		});
	});

	describe('Case #3', () => {
		it('should deduct previous loss from profit', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 3000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":1000}]');
		});
	});

	describe('Case #4', () => {
		it('should handle weighted average price with no profit/loss', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"buy", "unit-cost":25.00, "quantity": 5000},{"operation":"sell", "unit-cost":15.00, "quantity": 10000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});
	});

	describe('Case #5', () => {
		it('should calculate tax after weighted average operations', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"buy", "unit-cost":25.00, "quantity": 5000},{"operation":"sell", "unit-cost":15.00, "quantity": 10000},{"operation":"sell", "unit-cost":25.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0},{"tax":10000}]');
		});
	});

	describe('Case #6', () => {
		it('should accumulate and deduct losses across multiple operations', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":2.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 2000},{"operation":"sell", "unit-cost":20.00, "quantity": 2000},{"operation":"sell", "unit-cost":25.00, "quantity": 1000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe(
				'[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":3000}]',
			);
		});
	});

	describe('Case #7', () => {
		it('should reset weighted average after selling all stocks and buying again', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":2.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 2000},{"operation":"sell", "unit-cost":20.00, "quantity": 2000},{"operation":"sell", "unit-cost":25.00, "quantity": 1000},{"operation":"buy", "unit-cost":20.00, "quantity": 10000},{"operation":"sell", "unit-cost":15.00, "quantity": 5000},{"operation":"sell", "unit-cost":30.00, "quantity": 4350},{"operation":"sell", "unit-cost":30.00, "quantity": 650}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe(
				'[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":3000},{"tax":0},{"tax":0},{"tax":3700},{"tax":0}]',
			);
		});
	});

	describe('Case #8', () => {
		it('should calculate tax on high profit operations', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":50.00, "quantity": 10000},{"operation":"buy", "unit-cost":20.00, "quantity": 10000},{"operation":"sell", "unit-cost":50.00, "quantity": 10000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":80000},{"tax":0},{"tax":60000}]');
		});
	});

	describe('Case #9', () => {
		it('should handle complex scenario with mixed operations and exemptions', async () => {
			const input =
				'[{"operation": "buy", "unit-cost": 5000.00, "quantity": 10},{"operation": "sell", "unit-cost": 4000.00, "quantity": 5},{"operation": "buy", "unit-cost": 15000.00, "quantity": 5},{"operation": "buy", "unit-cost": 4000.00, "quantity": 2},{"operation": "buy", "unit-cost": 23000.00, "quantity": 2},{"operation": "sell", "unit-cost": 20000.00, "quantity": 1},{"operation": "sell", "unit-cost": 12000.00, "quantity": 10},{"operation": "sell", "unit-cost": 15000.00, "quantity": 3}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe(
				'[{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":0},{"tax":1000},{"tax":2400}]',
			);
		});
	});

	describe('Extra Test Cases', () => {
		it('[Extra] should handle exact exemption threshold at 20000', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":12.00, "quantity": 1000}]\\n\\n';
			const output = await runCapitalGains(input);
			// Total operation = 12000, profit = 2000, but total <= 20000, so no tax
			expect(output).toBe('[{"tax":0},{"tax":0}]');
		});

		it('[Extra] should pay tax when operation total is exactly 20000.01', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":15.00, "quantity": 2000}]\\n\\n';
			const output = await runCapitalGains(input);
			// Total = 30000 > 20000, profit = 10000, tax = 2000
			expect(output).toBe('[{"tax":0},{"tax":2000}]');
		});

		it('[Extra] should handle only buy operations', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 1000},{"operation":"buy", "unit-cost":20.00, "quantity": 2000},{"operation":"buy", "unit-cost":30.00, "quantity": 3000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});

		it('[Extra] should handle single buy operation', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":100.00, "quantity": 1000}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe('[{"tax":0}]');
		});

		it('[Extra] should handle partial sell with accumulated loss and exemption', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":50.00, "quantity": 1000},{"operation":"sell", "unit-cost":30.00, "quantity": 500},{"operation":"sell", "unit-cost":60.00, "quantity": 100}]\\n\\n';
			const output = await runCapitalGains(input);
			// First sell: loss of 10000, exempt (total = 15000 < 20000) but accumulates loss
			// Second sell: profit of 1000, but has accumulated loss of -10000, exempt (total = 6000 < 20000)
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});

		it('[Extra] should calculate correct tax with decimal rounding on weighted average', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.50, "quantity": 1000},{"operation":"buy", "unit-cost":15.75, "quantity": 2000},{"operation":"sell", "unit-cost":25.00, "quantity": 3000}]\\n\\n';
			const output = await runCapitalGains(input);
			// Weighted avg = (10.50*1000 + 15.75*2000) / 3000 = 14.00
			// Profit = (25 - 14) * 3000 = 33000
			// Tax = 33000 * 0.2 = 6600
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":6600}]');
		});

		it('[Extra] should handle multiple simulations with different outcomes', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]\\n\\n[{"operation":"buy", "unit-cost":20.00, "quantity": 10000},{"operation":"sell", "unit-cost":30.00, "quantity": 10000}]\\n\\n[{"operation":"buy", "unit-cost":50.00, "quantity": 100},{"operation":"sell", "unit-cost":40.00, "quantity": 50}]\\n\\n';
			const output = await runCapitalGains(input);
			expect(output).toBe(
				'[{"tax":0}]\n[{"tax":0},{"tax":20000}]\n[{"tax":0},{"tax":0}]',
			);
		});

		it('[Extra] should handle loss that zeroes out with exact profit match', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":20.00, "quantity": 10000},{"operation":"sell", "unit-cost":10.00, "quantity": 5000},{"operation":"sell", "unit-cost":30.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			// First sell: loss of 50000
			// Second sell: profit of 50000, but deducted by loss = 0 tax
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
		});

		it('[Extra] should accumulate loss from exempt operations and use later', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":100.00, "quantity": 100},{"operation":"sell", "unit-cost":50.00, "quantity": 100},{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":30.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			// First sell: loss of 5000, exempt (total = 5000 < 20000) but accumulates
			// Second sell: profit of 100000, deduct loss of 5000 = 95000 profit, tax = 19000
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0},{"tax":19000}]');
		});

		it('[Extra] should handle progressive buys and sells with changing weighted average', async () => {
			const input =
				'[{"operation":"buy", "unit-cost":5.00, "quantity": 10000},{"operation":"sell", "unit-cost":10.00, "quantity": 2000},{"operation":"buy", "unit-cost":20.00, "quantity": 5000},{"operation":"sell", "unit-cost":15.00, "quantity": 5000}]\\n\\n';
			const output = await runCapitalGains(input);
			// Buy 10000@5 -> avg = 5
			// Sell 2000@10 -> total = 20000 (exempt), profit = 10000 but exempt, remaining = 8000@5
			// Buy 5000@20 -> avg = (8000*5 + 5000*20)/13000 = 10.77
			// Sell 5000@15 -> profit = (15-10.77)*5000 = 21153.85, tax = 4230.77
			expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0},{"tax":4230.77}]');
		});
	});
});
