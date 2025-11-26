import { OPERATION } from '../constants.js';

export function parseOperationInput(json) {
	return {
		type: json.operation === 'buy' ? OPERATION.BUY : OPERATION.SELL,
		quantity: Number(json.quantity),
		unitPrice: Number(json['unit-cost']),
	};
}

function formatTax(taxValue) {
	return Number(taxValue.toFixed(2));
}

export function parseTaxesOutput(taxes) {
	return JSON.stringify(
		taxes.map((tax) => ({
			tax: formatTax(tax),
		})),
	);
}
