export function updateStateWithBuy(quantity, updatedAveragePrice, state) {
	return {
		quantity: state.quantity + quantity,
		averagePrice: updatedAveragePrice,
		accumulatedLoss: state.accumulatedLoss, // No change on buy
	};
}

export function updateStateWithSell(quantity, updatedAccumulatedLoss, state) {
	return {
		quantity: state.quantity - quantity,
		averagePrice: state.averagePrice, // No change on sell
		accumulatedLoss: updatedAccumulatedLoss,
	};
}
