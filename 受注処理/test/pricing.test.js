import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcSubtotal, calcDiscount, calcTax, calcOrderAmount } from '../src/pricing.js';

test('T-019 小計は 単価×数量 の合計になる', () => {
  const lines = [
    { unitPrice: 100, quantity: 3 },
    { unitPrice: 1000, quantity: 2 },
  ];
  assert.equal(calcSubtotal(lines), 2300);
});

test('T-020 小計9,999円なら割引なし', () => {
  assert.equal(calcDiscount(9999), 0);
});

test('T-021 小計10,000円なら5%割引', () => {
  assert.equal(calcDiscount(10000), 500);
});

test('T-022 小計10,001円なら5%割引（円未満切り捨て）', () => {
  assert.equal(calcDiscount(10001), 500);
});

test('T-023 消費税は円未満切り捨て（1,005円→100円）', () => {
  assert.equal(calcTax(1005), 100);
});

test('T-024 消費税：端数がない場合（2,000円→200円）', () => {
  assert.equal(calcTax(2000), 200);
});

test('T-025 送料：税込5,000円ちょうどなら無料', () => {
  const amount = calcOrderAmount([{ unitPrice: 4546, quantity: 1 }]); // 税抜4,546円＋税454円
  assert.equal(amount.shippingFee, 0);
});

test('T-026 送料：税込4,999円なら500円', () => {
  const amount = calcOrderAmount([{ unitPrice: 4545, quantity: 1 }]); // 税抜4,545円＋税454円
  assert.equal(amount.shippingFee, 500);
});

test('T-027 合計金額 = 小計 − 割引 + 消費税 + 送料', () => {
  const amount = calcOrderAmount([{ unitPrice: 100, quantity: 20 }]);
  assert.deepEqual(amount, { subtotal: 2000, discount: 0, tax: 200, shippingFee: 500, total: 2700 });
});
