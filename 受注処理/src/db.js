// データベース（SQLite・メモリ上）の作成と初期データ投入
import { DatabaseSync } from 'node:sqlite';

export function createDatabase() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE customers (
      customer_id  TEXT    PRIMARY KEY,
      name         TEXT    NOT NULL,
      credit_limit INTEGER NOT NULL,
      status       TEXT    NOT NULL DEFAULT 'ACTIVE'
    );
    CREATE TABLE products (
      product_id TEXT    PRIMARY KEY,
      name       TEXT    NOT NULL,
      unit_price INTEGER NOT NULL,
      stock      INTEGER NOT NULL,
      status     TEXT    NOT NULL DEFAULT 'ON_SALE'
    );
    CREATE TABLE orders (
      order_id     INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id  TEXT    NOT NULL REFERENCES customers(customer_id),
      order_date   TEXT    NOT NULL,
      subtotal     INTEGER NOT NULL,
      discount     INTEGER NOT NULL,
      tax          INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL,
      total        INTEGER NOT NULL,
      status       TEXT    NOT NULL
    );
    CREATE TABLE order_items (
      order_id   INTEGER NOT NULL REFERENCES orders(order_id),
      line_no    INTEGER NOT NULL,
      product_id TEXT    NOT NULL REFERENCES products(product_id),
      quantity   INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      PRIMARY KEY (order_id, line_no)
    );
  `);
  return db;
}

// 試験用の初期データ
export function seed(db) {
  const addCustomer = db.prepare(
    'INSERT INTO customers (customer_id, name, credit_limit, status) VALUES (?, ?, ?, ?)'
  );
  addCustomer.run('C001', '株式会社サンプル商事', 100000, 'ACTIVE');
  addCustomer.run('C002', '有限会社テスト物産', 20000, 'ACTIVE');
  addCustomer.run('C003', '停止中商店', 50000, 'SUSPENDED');

  const addProduct = db.prepare(
    'INSERT INTO products (product_id, name, unit_price, stock, status) VALUES (?, ?, ?, ?, ?)'
  );
  addProduct.run('P001', 'ボールペン', 100, 500, 'ON_SALE');
  addProduct.run('P002', 'ノート', 1000, 50, 'ON_SALE');
  addProduct.run('P003', 'ファイル', 1005, 30, 'ON_SALE');
  addProduct.run('P004', '旧型ホッチキス', 800, 10, 'DISCONTINUED');
  addProduct.run('P005', '電卓', 4546, 5, 'ON_SALE');
  addProduct.run('P006', '付箋', 1, 1000, 'ON_SALE');
}
