import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { promisify } from 'util';

const execAsync = promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../..');

describe('CLI Index', () => {
	const runCLI = async (input) => {
		const cliPath = path.join(projectRoot, 'src/cli/index.js');
		const { stdout } = await execAsync(`echo '${input}' | node ${cliPath}`, {
			cwd: projectRoot,
			timeout: 2000,
		});
		return stdout.trim();
	};

	it('should process single line and output taxes immediately', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":20.00, "quantity": 5000}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":10000}]');
	});

	it('should handle buy operation', async () => {
		const input = '[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0}]');
	});

	it('should handle complex operations with loss deduction', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":5.00, "quantity": 5000},{"operation":"sell", "unit-cost":20.00, "quantity": 3000}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":0},{"tax":1000}]');
	});

	it('should handle multiple buy operations', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"buy", "unit-cost":25.00, "quantity": 5000},{"operation":"sell", "unit-cost":15.00, "quantity": 10000}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
	});

	it('should handle exempt operations', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 100},{"operation":"sell", "unit-cost":15.00, "quantity": 50},{"operation":"sell", "unit-cost":15.00, "quantity": 50}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0}]');
	});

	it('should handle large profit', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"sell", "unit-cost":50.00, "quantity": 10000}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":80000}]');
	});

	it('should handle weighted average price calculation', async () => {
		const input =
			'[{"operation":"buy", "unit-cost":10.00, "quantity": 10000},{"operation":"buy", "unit-cost":25.00, "quantity": 5000},{"operation":"sell", "unit-cost":15.00, "quantity": 10000},{"operation":"sell", "unit-cost":25.00, "quantity": 5000}]';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0},{"tax":0},{"tax":0},{"tax":10000}]');
	});

	it('should process input with whitespace', async () => {
		const input =
			'  [{"operation":"buy", "unit-cost":10.00, "quantity": 100}]  ';
		const output = await runCLI(input);

		expect(output).toBe('[{"tax":0}]');
	});
});
