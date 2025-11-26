export function computeWeightedAveragePrice(
	currentQuantity,
	currentAveragePrice,
	quantity,
	unitPrice,
) {
	return (
		(currentQuantity * currentAveragePrice + quantity * unitPrice) /
		(currentQuantity + quantity)
	);
}

export function computeGainOrLoss(quantity, averagePrice, unitPrice) {
	return (unitPrice - averagePrice) * quantity;
}
