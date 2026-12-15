const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
const Product = require('../../models/product.model');
const send = require('../../utils/response');

// คืน stock ให้สินค้าทุกตัวในรายการ (ใช้ตอนสั่งไม่สำเร็จ และตอนลบ Order)
async function giveBackStock(items) {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
}

// แสดงรายการ Order ทั้งหมด - GET /api/v1/orders
// เรียงจากล่าสุดก่อน (createdAt: -1 = มากไปน้อย, createdAt มาจาก timestamps: true ใน model)
router.get('/', async function (req, res, next) {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    return send(res, 200, 'get orders success', orders);
  } catch (error) {
    return next(error);
  }
});

// สั่งซื้อหลายสินค้าใน Order เดียว - POST /api/v1/orders
// body: { items: [ { product: "<id สินค้า>", quantity: 2 }, ... ] }
router.post('/', async function (req, res, next) {
  const items = req.body.items;
  if (!Array.isArray(items) || items.length === 0) {
    return send(res, 400, 'items must be a non-empty array.');
  }

  const taken = []; // สินค้าที่ตัด stock ไปแล้ว (ไว้คืนถ้ามีตัวไหนสั่งไม่ได้)
  try {
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        await giveBackStock(taken);
        return send(res, 400, 'quantity must be a whole number of at least 1.');
      }

      // ตัด stock: เช็ก "stock ยังพอ" และลด stock ในคำสั่งเดียว (ไม่พอจะได้ null)
      const product = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { returnDocument: 'after' }
      );

      if (!product) {
        // ตัวนี้สั่งไม่ได้ -> คืน stock ตัวก่อนหน้าทั้งหมด จะได้ไม่มีของหายไปครึ่งๆ กลางๆ
        await giveBackStock(taken);
        const found = await Product.findById(item.product);
        if (!found) return send(res, 400, 'product not found');
        return send(res, 400, `not enough stock for ${found.name} (in stock: ${found.stock}).`);
      }

      taken.push({ product: product._id, name: product.name, quantity: quantity, price: product.price });
    }

    // รวมยอดทุกสินค้า
    let total = 0;
    for (const item of taken) {
      total = total + item.price * item.quantity;
    }

    const order = await Order.create({ items: taken, total: total });
    return send(res, 201, 'add order successfully', order);
  } catch (error) {
    // พังกลางทาง (เช่น id ผิดรูปแบบ) ก็ต้องคืน stock ที่ตัดไปแล้ว
    await giveBackStock(taken);
    return next(error);
  }
});

// ลบ Order - DELETE /api/v1/orders/:id
// คืน stock ให้ทุกสินค้าใน Order (ถ้าสินค้ายังไม่ถูกลบ) เพราะตอนสั่งซื้อตัด stock ไปแล้ว
router.delete('/:id', async function (req, res, next) {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return send(res, 400, 'order not found');

    await giveBackStock(order.items);
    return send(res, 200, 'delete order success', order);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
