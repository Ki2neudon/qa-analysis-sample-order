import { createDatabase, seed } from '../src/db.js';
import { OrderService } from '../src/orderService.js';

// 試験ごとに新しいDBを用意する
export function setup() {
  const db = createDatabase();
  seed(db);
  const service = new OrderService(db, { today: () => '2026-11-20' });
  const stockOf = (productId) =>
    db.prepare('SELECT stock FROM products WHERE product_id = ?').get(productId).stock;
  return { db, service, stockOf };
}

export const errorCode = (code) => (err) => err.code === code;
