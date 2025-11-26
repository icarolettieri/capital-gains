import readline from 'readline';
import { parseOperationInput, parseTaxesOutput } from './parse.js';
import { run } from './run.js';

const rl = readline.createInterface({
	input: process.stdin,
	output: process.stdout,
	terminal: false,
});

rl.on('line', (line) => {
	const trimmedLine = line.trim();

	// Linha vazia encerra a aplicação apenas se stdin for interativo
	if (trimmedLine === '') {
		return;
	}

	const block = JSON.parse(trimmedLine);
	const operations = block.map(parseOperationInput);
	const taxes = run(operations);
	const output = parseTaxesOutput(taxes);

	console.log(output);
});
