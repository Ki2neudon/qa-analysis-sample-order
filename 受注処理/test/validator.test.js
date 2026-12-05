import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateOrderRequest } from '../src/validator.js';
import { errorCode } from './helper.js';

const item = (quantity = 1) => ({ productId: 'P001', quantity });

test('T-001 正しい注文内容はエラーにならない', () => {
  assert.doesNotThrow(() => validateOrderRequest({ customerId: 'C001', items: [item(1)] }));
});

test('T-002 顧客IDが未入力ならエラー', () => {
  assert.throws(() => validateOrderRequest({ items: [item(1)] }), errorCode('E101'));
});

test('T-003 明細が0件ならエラー', () => {
  assert.throws(() => validateOrderRequest({ customerId: 'C001', items: [] }), errorCode('E102'));
});

test('T-004 明細が11件ならエラー', () => {
  const items = Array.from({ length: 11 }, () => item(1));
  assert.throws(() => validateOrderRequest({ customerId: 'C001', items }), errorCode('E103'));
});

test('T-005 数量が0ならエラー', () => {
  assert.throws(
    () => validateOrderRequest({ customerId: 'C001', items: [item(0)] }),
    errorCode('E105')
  );
});

test('T-006 数量が100ならエラー', () => {
  assert.throws(
    () => validateOrderRequest({ customerId: 'C001', items: [item(100)] }),
    errorCode('E105')
  );
});

test('T-007 数量が小数ならエラー', () => {
  assert.throws(
    () => validateOrderRequest({ customerId: 'C001', items: [item(1.5)] }),
    errorCode('E105')
  );
});

test('T-008 数量が99ならエラーにならない', () => {
  assert.doesNotThrow(() => validateOrderRequest({ customerId: 'C001', items: [item(99)] }));
});
