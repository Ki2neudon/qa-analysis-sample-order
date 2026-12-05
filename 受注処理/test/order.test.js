import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, errorCode } from './helper.js';

// ---- F-05 受注登録／F-06 受注照会 ----
test('T-028 受注登録で受注と明細が保存され、状態が「受注済」になる', () => {
  const { service } = setup();
  const order = service.createOrder({
    customerId: 'C001',
    items: [{ productId: 'P001', quantity: 20 }],
  });
  assert.equal(order.status, 'ORDERED');
  assert.equal(order.total, 2700);
  assert.equal(order.items.length, 1);
  assert.deepEqual(service.getOrder(order.order_id), order);
});

test('T-029 存在しない受注IDを照会するとエラー', () => {
  const { service } = setup();
  assert.throws(() => service.getOrder(9999), errorCode('E501'));
});

// ---- F-07 受注キャンセル ----
test('T-030 キャンセルすると状態が「キャンセル」になる', () => {
  const { service } = setup();
  const order = service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 1 }] });
  assert.equal(service.cancelOrder(order.order_id).status, 'CANCELLED');
});

test('T-031 キャンセルすると全明細の在庫が戻る（2明細）', () => {
  const { service, stockOf } = setup();
  const order = service.createOrder({
    customerId: 'C001',
    items: [
      { productId: 'P001', quantity: 10 },
      { productId: 'P002', quantity: 2 },
    ],
  });
  service.cancelOrder(order.order_id);
  assert.equal(stockOf('P001'), 500);
  assert.equal(stockOf('P002'), 50);
});

test('T-032 出荷済の受注はキャンセルできない', () => {
  const { service } = setup();
  const order = service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 1 }] });
  service.shipOrder(order.order_id);
  assert.throws(() => service.cancelOrder(order.order_id), errorCode('E701'));
});

test('T-033 キャンセル済の受注は再度キャンセルできない', () => {
  const { service } = setup();
  const order = service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 1 }] });
  service.cancelOrder(order.order_id);
  assert.throws(() => service.cancelOrder(order.order_id), errorCode('E701'));
});

// ---- F-08 出荷登録 ----
test('T-034 出荷登録すると状態が「出荷済」になる', () => {
  const { service } = setup();
  const order = service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 1 }] });
  assert.equal(service.shipOrder(order.order_id).status, 'SHIPPED');
});

test('T-035 キャンセル済の受注は出荷登録できない', () => {
  const { service } = setup();
  const order = service.createOrder({ customerId: 'C001', items: [{ productId: 'P001', quantity: 1 }] });
  service.cancelOrder(order.order_id);
  assert.throws(() => service.shipOrder(order.order_id), errorCode('E801'));
});
