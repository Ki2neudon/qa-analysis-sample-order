// F-02 顧客・与信チェック
import { BusinessError } from './errors.js';

export class CustomerService {
  constructor(db) {
    this.db = db;
  }

  getActiveCustomer(customerId) {
    const customer = this.db
      .prepare('SELECT * FROM customers WHERE customer_id = ?')
      .get(customerId);
    if (!customer) {
      throw new BusinessError('E201', `顧客が存在しません: ${customerId}`);
    }
    if (customer.status !== 'ACTIVE') {
      throw new BusinessError('E202', `取引停止中の顧客です: ${customerId}`);
    }
    return customer;
  }

  // 与信チェック：今回の請求金額が与信限度額を超えないこと
  checkCredit(customer, orderTotal) {
    if (orderTotal > customer.credit_limit) {
      throw new BusinessError('E203', '与信限度額を超えています');
    }
  }
}
