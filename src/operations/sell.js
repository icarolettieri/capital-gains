import { updateStateWithSell } from '../state/update.js';
import { computeGainOrLoss } from './price.js';
import {
	calculateCapitalGainsTax,
	computeUpdatedAccumulatedLoss,
} from './tax.js';

export function handleSell(operation, state) {
	// 1. Compute gain or loss from the sale
	const gainOrLoss = computeGainOrLoss(
		operation.quantity,
		state.averagePrice,
		operation.unitPrice,
	);

	// 2. Calculate total value of the operation
	const totalValue = operation.quantity * operation.unitPrice;

	// 3. Calculate capital gains tax
	const tax = calculateCapitalGainsTax(
		gainOrLoss,
		totalValue,
		state.accumulatedLoss,
	);

	// 4. Update accumulated loss
	const updatedAccumulatedLoss = computeUpdatedAccumulatedLoss(
		gainOrLoss,
		totalValue,
		state.accumulatedLoss,
	);

	// 5. Update state with new accumulated loss and quantity held
	const newState = updateStateWithSell(
		operation.quantity,
		updatedAccumulatedLoss,
		state,
	);

	return { newState, tax };
}
