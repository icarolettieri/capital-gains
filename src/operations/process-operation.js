import { OPERATION } from '../constants.js';
import { handleBuy } from './buy.js';
import { handleSell } from './sell.js';

export function processOperation(operation, state) {
	if (operation.type === OPERATION.BUY) {
		return handleBuy(operation, state);
	}

	if (operation.type === OPERATION.SELL) {
		return handleSell(operation, state);
	}
}
