import { updateStateWithBuy } from '../state/update.js';
import { computeWeightedAveragePrice } from './price.js';

export function handleBuy(operation, state) {
	// 1. Compute new average price
	const newAveragePrice = computeWeightedAveragePrice(
		state.quantity,
		state.averagePrice,
		operation.quantity,
		operation.unitPrice,
	);

	// 2. Update state with new average price and quantity held
	const newState = updateStateWithBuy(
		operation.quantity,
		newAveragePrice,
		state,
	);

	// 3. No tax on buy operations
	return { newState, tax: 0 };
}
