// F-03 商品・在庫チェック／在庫の引当と戻し
import { BusinessError } from './errors.js';

export class ProductService {
  constructor(db) {
    this.db = db;
  }

  getProduct(productId) {
    const product = this.db
      .prepare('SELECT * FROM products WHERE product_id = ?')
      .get(productId);
    if (!product) {
      throw new BusinessError('E301', `商品が存在しません: ${productId}`);
    }
    return product;
  }

  getOrderableProduct(productId, quantity) {
    const product = this.getProduct(productId);
    if (product.status !== 'ON_SALE') {
      throw new BusinessError('E302', `販売停止中の商品です: ${productId}`);
    }
    if (product.stock <= quantity) {
      throw new BusinessError('E303', `在庫が不足しています: ${productId}`);
    }
    return product;
  }

  reserveStock(productId, quantity) {
    this.db
      .prepare('UPDATE products SET stock = stock - ? WHERE product_id = ?')
      .run(quantity, productId);
  }

  releaseStock(productId, quantity) {
    this.db
      .prepare('UPDATE products SET stock = stock + ? WHERE product_id = ?')
      .run(quantity, productId);
  }
}
