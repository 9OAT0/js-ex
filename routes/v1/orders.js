const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
const Product = require('../../models/product.model');
const send = require('../../utils/response');

// แสดงรายการ Order ทั้งหมด - GET /api/v1/orders
router.get('/', async function (req, res, next) {
  try {
    const orders = await Order.find({}).populate('product');
    return send(res, 200, 'get orders success', orders);
  } catch (error) {
    return next(error);
  }
});

// ลบ Order - DELETE /api/v1/orders/:id
// คืน stock ให้สินค้า (ถ้าสินค้ายังไม่ถูกลบ) เพราะตอนสั่งซื้อตัด stock ไปแล้ว
router.delete('/:id', async function (req, res, next) {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return send(res, 400, 'order not found');

    await Product.findByIdAndUpdate(order.product, { $inc: { stock: order.quantity } });
    return send(res, 200, 'delete order success', order);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;