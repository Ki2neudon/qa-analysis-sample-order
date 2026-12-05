import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, errorCode } from './helper.js';

// ---- F-02 顧客・与信チェック ----
test('T-009 存在しない顧客ならエラー', () => {
  const { service } = setup();
  assert.throws(
    () => service.createOrder({ customerId: 'C999', items: [{ productId: 'P001', quantity: 1 }] }),
    errorCode('E201')
  );
});

test('T-010 取引停止中の顧客ならエラー', () => {
  const { service } = setup();
  assert.throws(
    () => service.createOrder({ customerId: 'C003', items: [{ productId: 'P001', quantity: 1 }] }),
    errorCode('E202')
  );
});

test('T-011 与信：今回の請求金額が限度額以内なら受注できる', () => {
  const { service } = setup();
  const order = service.createOrder({
    customerId: 'C002',
    items: [{ productId: 'P002', quantity: 9 }], // 請求合計 9,900円 / 限度額 20,000円
  });
  assert.equal(order.status, 'ORDERED');
});

test('T-012 与信：今回の請求金額だけで限度額を超えるならエラー', () => {
  const { service } = setup();
  assert.throws(
    () =>
      service.createOrder({
        customerId: 'C002',
        items: [{ productId: 'P002', quantity: 20 }], // 請求合計 20,900円
      }),
    errorCode('E203')
  );
});

test('T-013 与信：未出荷の受注残と今回の合計が限度額を超えるならエラー', () => {
  const { service } = setup();
  service.createOrder({ customerId: 'C002', items: [{ productId: 'P002', quantity: 9 }] }); // 9,900円
  assert.throws(
    () =>
      service.createOrder({
        customerId: 'C002',
        items: [{ productId: 'P002', quantity: 11 }], // 11,495円（合計 21,395円）
      }),
    errorCode('E203')
  );
});

// ---- F-03 商品・在庫チェック ----
test('T-014 存在しない商品ならエラー', () => {
  const { service } = setup();
  assert.throws(
    () => service.createOrder({ customerId: 'C001', items: [{ productId: 'P999', quantity: 1 }] }),
    errorCode('E301')
  );
});

test('T-015 販売停止中の商品ならエラー', () => {
  const { service } = setup();
  assert.throws(
    () => service.createOrder({ customerId: 'C001', items: [{ productId: 'P004', quantity: 1 }] }),
    errorCode('E302')
  );
});

test('T-016 在庫数より多い数量ならエラー', () => {
  const { service } = setup();
  assert.throws(
    () => service.createOrder({ customerId: 'C001', items: [{ productId: 'P005', quantity: 6 }] }),
    errorCode('E303')
  );
});

test('T-017 在庫数と同じ数量なら受注できる', () => {
  const { service, stockOf } = setup();
  const order = service.createOrder({
    customerId: 'C001',
    items: [{ productId: 'P005', quantity: 5 }],
  });
  assert.equal(order.status, 'ORDERED');
  assert.equal(stockOf('P005'), 0);
});

test('T-018 受注すると在庫数が減る', () => {
  const { service, stockOf } = setup();
  service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 10 }] });
  assert.equal(stockOf('P001'), 490);
});
