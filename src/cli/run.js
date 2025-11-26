import { processOperation } from '../operations/process-operation.js';
import { initialState } from '../state/initial-state.js';

export function run(operations) {
	let state = { ...initialState };
	const taxes = [];

	for (const operation of operations) {
		const { newState, tax } = processOperation(operation, state);

		taxes.push(tax);
		state = newState;
	}

	return taxes;
}
