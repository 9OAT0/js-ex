const express = require('express');
const router = express.Router();
const Product = require('../../models/product.model');
const Order = require('../../models/order.model');
const checkId = require('../../middleware/checkId.middleware');
const response = require('../../utils/response');

/* แสดงรายการ Product ทั้งหมด - GET /api/v1/products */
router.get('/', async function (req, res) {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    return response.ok(res, products); // ไม่มีรายการ = []
  } catch (error) {
    return response.error(res, error);
  }
});

/* ดูรายการ Product 1 รายการ - GET /api/v1/products/:id */
router.get('/:id', checkId, async function (req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return response.badRequest(res, 'product not found'); // data: null
    return response.ok(res, product);
  } catch (error) {
    return response.error(res, error);
  }
});

/* เพิ่มรายการ Product - POST /api/v1/products  body: { name, price, stock?, description? } */
router.post('/', async function (req, res) {
  try {
    const { name, price, stock, description } = req.body;
    const product = new Product({ name, price, stock, description });
    await product.save();
    return response.created(res, product);
  } catch (error) {
    return response.error(res, error);
  }
});

/* แก้ไขรายการ Product - PUT /api/v1/products/:id */
router.put('/:id', checkId, async function (req, res) {
  try {
    // อัปเดตเฉพาะ field ที่ส่งมา
    const update = {};
    for (const key of ['name', 'price', 'stock', 'description']) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      update,
      { returnDocument: 'after', runValidators: true }
    );
    if (!product) return response.badRequest(res, 'product not found');
    return response.ok(res, product);
  } catch (error) {
    return response.error(res, error);
  }
});

/* ลบรายการ Product - DELETE /api/v1/products/:id */
router.delete('/:id', checkId, async function (req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return response.badRequest(res, 'product not found');
    return response.ok(res, product);
  } catch (error) {
    return response.error(res, error);
  }
});

/* แสดง Order ทั้งหมดของ Product - GET /api/v1/products/:id/orders */
router.get('/:id/orders', checkId, async function (req, res) {
  try {
    const product = await Product.exists({ _id: req.params.id });
    if (!product) return response.badRequest(res, 'product not found');

    const orders = await Order.find({ product: req.params.id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    return response.ok(res, orders);
  } catch (error) {
    return response.error(res, error);
  }
});

/* เพิ่ม Order ใน Product - POST /api/v1/products/:id/orders  body: { quantity } */
router.post('/:id/orders', checkId, async function (req, res) {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return response.badRequest(res, 'quantity must be an integer of at least 1.');
    }

    // ตัด stock ก็ต่อเมื่อ stock พอ (เช็กและลดในคำสั่งเดียว กันสั่งพร้อมกันแล้ว stock ติดลบ)
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { returnDocument: 'after' }
    );

    if (!product) {
      const existing = await Product.findById(req.params.id);
      if (!existing) return response.badRequest(res, 'product not found');
      // Order เกินกว่าใน Stock -> ไม่สามารถเพิ่ม Order ได้
      return response.badRequest(res, `not enough stock (in stock: ${existing.stock}).`);
    }

    try {
      const order = await Order.create({
        product: product._id,
        user: req.auth.id,
        quantity: quantity,
        price: product.price,
        total: product.price * quantity
      });
      return response.created(res, order);
    } catch (error) {
      // บันทึก Order ไม่สำเร็จ -> คืน stock กลับ
      await Product.updateOne({ _id: product._id }, { $inc: { stock: quantity } });
      throw error;
    }
  } catch (error) {
    return response.error(res, error);
  }
});

module.exports = router;
