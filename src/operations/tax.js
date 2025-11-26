import {
	CAPITAL_GAINS_EXEMPTION_THRESHOLD,
	CAPITAL_GAINS_TAX_RATE,
} from '../constants.js';

export function calculateCapitalGainsTax(
	gainOrLoss,
	totalValue,
	accumulatedLoss,
) {
	// 1. Check if the total value is below the exemption threshold
	// If the total value of the operation is less than or equal to the exemption threshold, no tax is applied.
	if (totalValue <= CAPITAL_GAINS_EXEMPTION_THRESHOLD) return 0;

	// 2. Calculate net gain after applying accumulated losses
	const netGain = gainOrLoss + accumulatedLoss;

	// 3. If net gain is zero or negative, no tax is applied.
	if (netGain <= 0) return 0;

	// 4. Calculate and return the capital gains tax
	return netGain * CAPITAL_GAINS_TAX_RATE;
}

export function computeUpdatedAccumulatedLoss(
	gainOrLoss,
	totalValue,
	accumulatedLoss,
) {
	const netGain = accumulatedLoss + gainOrLoss;

	// 1. Loss in operation: always update accumulated loss
	if (gainOrLoss < 0) {
		return netGain;
	}

	// 2. Profit on exempt operation (<= 20k): do NOT reduce accumulated loss
	if (gainOrLoss > 0 && totalValue <= CAPITAL_GAINS_EXEMPTION_THRESHOLD) {
		return accumulatedLoss;
	}

	// 3. Gain in operation: update accumulated loss based on net gain
	// 3.1. If net gain is negative, update accumulated loss
	if (netGain < 0) {
		return netGain;
	}

	// 3.2. If net gain is zero or positive, reset accumulated loss to zero
	return 0;
}
