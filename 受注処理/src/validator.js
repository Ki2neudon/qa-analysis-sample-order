// F-01 注文内容チェック
import { BusinessError } from './errors.js';

export const MAX_LINES = 10;
export const MAX_QUANTITY = 99;

export function validateOrderRequest(request) {
  if (!request || !request.customerId) {
    throw new BusinessError('E101', '顧客IDが入力されていません');
  }
  const items = request.items;
  if (!Array.isArray(items) || items.length === 0) {
    throw new BusinessError('E102', '明細が1件もありません');
  }
  if (items.length > MAX_LINES) {
    throw new BusinessError('E103', `明細は${MAX_LINES}件までです`);
  }
  for (const item of items) {
    if (!item.productId) {
      throw new BusinessError('E104', '商品IDが入力されていません');
    }
    const q = item.quantity;
    if (!Number.isInteger(q) || q > MAX_QUANTITY) {
      throw new BusinessError('E105', `数量は1〜${MAX_QUANTITY}の整数で入力してください`);
    }
  }
}
