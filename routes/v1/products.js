const express = require('express');
const router = express.Router();
const Product = require('../../models/product.model');
const Order = require('../../models/order.model');
const send = require('../../utils/response');

// หมายเหตุ: ถ้า :id ผิดรูปแบบ Mongoose จะ throw error แล้วไปตกที่ catch -> 400

/* แสดงรายการ Product ทั้งหมด - GET /api/v1/products */
router.get('/', async function (req, res) {
  try {
    const products = await Product.find({});
    return send(res, 200, products); // ไม่มีรายการ = []
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* ดูรายการ Product 1 รายการ - GET /api/v1/products/:id */
router.get('/:id', async function (req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, null, 'product not found');
    return send(res, 200, product);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* เพิ่มรายการ Product - POST /api/v1/products  body: { name, price, stock, description } */
router.post('/', async function (req, res) {
  try {
    const { name, price, stock, description } = req.body;
    const product = await Product.create({ name, price, stock, description });
    return send(res, 201, product);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* แก้ไขรายการ Product - PUT /api/v1/products/:id */
router.put('/:id', async function (req, res) {
  try {
    const { name, price, stock, description } = req.body; // field ที่ไม่ได้ส่งมาจะไม่ถูกแก้
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, stock, description },
      { returnDocument: 'after', runValidators: true }
    );
    if (!product) return send(res, 400, null, 'product not found');
    return send(res, 200, product);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* ลบรายการ Product - DELETE /api/v1/products/:id */
router.delete('/:id', async function (req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return send(res, 400, null, 'product not found');
    return send(res, 200, product);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* แสดง Order ทั้งหมดของ Product - GET /api/v1/products/:id/orders */
router.get('/:id/orders', async function (req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, null, 'product not found');

    const orders = await Order.find({ product: product._id });
    return send(res, 200, orders);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* เพิ่ม Order ใน Product - POST /api/v1/products/:id/orders  body: { quantity } */
router.post('/:id/orders', async function (req, res) {
  try {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) return send(res, 400, null, 'quantity must be a whole number of at least 1.');

    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, null, 'product not found');

    // Order เกินกว่าใน Stock -> ไม่สามารถเพิ่ม Order ได้
    if (quantity > product.stock) {
      return send(res, 400, null, `not enough stock (in stock: ${product.stock}).`);
    }

    // ตัด stock: เช็ก "stock ยังพอ" และลด stock ในคำสั่งเดียว
    // ถ้ามีคนสั่งตัดหน้าไปก่อนจน stock ไม่พอแล้ว คำสั่งนี้จะไม่เจอ product (ได้ null)
    const updated = await Product.findOneAndUpdate(
      { _id: product._id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) return send(res, 400, null, 'not enough stock.');

    const order = await Order.create({
      product: product._id,
      user: req.auth.id,
      quantity: quantity,
      price: product.price,
      total: product.price * quantity
    });
    return send(res, 201, order);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

module.exports = router;
