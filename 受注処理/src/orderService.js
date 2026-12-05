// F-05 受注登録／F-06 受注照会／F-07 受注キャンセル／F-08 出荷登録
import { BusinessError } from './errors.js';
import { validateOrderRequest } from './validator.js';
import { calcOrderAmount } from './pricing.js';
import { CustomerService } from './customerService.js';
import { ProductService } from './productService.js';

export const OrderStatus = Object.freeze({
  ORDERED: 'ORDERED',
  SHIPPED: 'SHIPPED',
  CANCELLED: 'CANCELLED',
});

export class OrderService {
  constructor(db, { today = () => new Date().toISOString().slice(0, 10) } = {}) {
    this.db = db;
    this.today = today;
    this.customers = new CustomerService(db);
    this.products = new ProductService(db);
  }

  createOrder(request) {
    validateOrderRequest(request);
    const customer = this.customers.getActiveCustomer(request.customerId);

    const lines = [];
    for (const item of request.items) {
      const product = this.products.getOrderableProduct(item.productId, item.quantity);
      this.products.reserveStock(product.product_id, item.quantity);
      lines.push({
        productId: product.product_id,
        quantity: item.quantity,
        unitPrice: product.unit_price,
      });
    }

    const amount = calcOrderAmount(lines);
    this.customers.checkCredit(customer, amount.total);

    this.db.exec('BEGIN');
    try {
      const result = this.db
        .prepare(
          `INSERT INTO orders
             (customer_id, order_date, subtotal, discount, tax, shipping_fee, total, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          customer.customer_id,
          this.today(),
          amount.subtotal,
          amount.discount,
          amount.tax,
          amount.shippingFee,
          amount.total,
          OrderStatus.ORDERED
        );
      const orderId = Number(result.lastInsertRowid);
      const insertItem = this.db.prepare(
        `INSERT INTO order_items (order_id, line_no, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?)`
      );
      lines.forEach((line, i) => {
        insertItem.run(orderId, i + 1, line.productId, line.quantity, line.unitPrice);
      });
      this.db.exec('COMMIT');
      return this.getOrder(orderId);
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }

  getOrder(orderId) {
    const order = this.db.prepare('SELECT * FROM orders WHERE order_id = ?').get(orderId);
    if (!order) {
      throw new BusinessError('E501', `受注が存在しません: ${orderId}`);
    }
    const items = this.db
      .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY line_no')
      .all(orderId);
    return { ...order, items };
  }

  cancelOrder(orderId) {
    const order = this.getOrder(orderId);
    if (order.status === OrderStatus.CANCELLED) {
      throw new BusinessError('E701', `この受注はキャンセルできません: ${orderId}`);
    }

    this.db.exec('BEGIN');
    try {
      const item = this.db
        .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY line_no')
        .get(orderId);
      if (item) {
        this.products.releaseStock(item.product_id, item.quantity);
      }
      this.db
        .prepare('UPDATE orders SET status = ? WHERE order_id = ?')
        .run(OrderStatus.CANCELLED, orderId);
      this.db.exec('COMMIT');
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
    return this.getOrder(orderId);
  }

  shipOrder(orderId) {
    const order = this.getOrder(orderId);
    if (order.status !== OrderStatus.ORDERED) {
      throw new BusinessError('E801', `この受注は出荷できません: ${orderId}`);
    }
    this.db
      .prepare('UPDATE orders SET status = ? WHERE order_id = ?')
      .run(OrderStatus.SHIPPED, orderId);
    return this.getOrder(orderId);
  }
}
