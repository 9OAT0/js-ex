const express = require('express');
const router = express.Router();
const Product = require('../../models/product.model');
const Order = require('../../models/order.model');
const send = require('../../utils/response');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public/images/');
  },
  filename: (req, file, cb) => {
    const uniq = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniq);
  }
});

const upload = multer({ storage: storage });

// แสดงรายการ Product ทั้งหมด - GET /api/v1/products
router.get('/', async function (req, res, next) {
  try {
    const products = await Product.find({});
    return send(res, 200, null, products); 
  } catch (error) {
    return next(error);
  }
});

// ดูรายการ Product 1 รายการ - GET /api/v1/products/:id 
router.get('/:id', async function (req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, 'product not found');
    return send(res, 200, 'get product success', product);
  } catch (error) {
    return next(error);
  }
});

// เพิ่มรายการ Product - POST /api/v1/products  body (form-data): name, price, stock, description, image (ไฟล์)
router.post('/', upload.single('image'), async function (req, res, next) {
  try {
    const { name, price, stock, description } = req.body;
    const image = req.file ? req.file.filename : undefined; // ไม่แนบรูปก็ได้
    const product = await Product.create({ name, price, stock, description, image });
    return send(res, 201, 'create product success', product);
  } catch (error) {
    return next(error);
  }
});

// แก้ไขรายการ Product - PUT /api/v1/products/:id
router.put('/:id', upload.single('image'), async function (req, res, next) {
  try {
    const { name, price, stock, description } = req.body;
    const image = req.file ? req.file.filename : undefined; // ไม่แนบรูป = ใช้รูปเดิม
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, stock, description, image },
      { returnDocument: 'after', runValidators: true }
    );
    if (!product) return send(res, 400, 'product not found');
    return send(res, 200, 'update product success', product);
  } catch (error) {
    return next(error);
  }
});

// ลบรายการ Product - DELETE /api/v1/products/:id
router.delete('/:id', async function (req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return send(res, 400, 'product not found');
    return send(res, 200, 'delete product success', product);
  } catch (error) {
    return next(error);
  }
});

// แสดง Order ทั้งหมดของ Product - GET /api/v1/products/:id/orders
router.get('/:id/orders', async function (req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, 'product not found');

    // หา Order ที่มีสินค้านี้อยู่ใน items
    const orders = await Order.find({ 'items.product': product._id }).sort({ createdAt: -1 });
    return send(res, 200, 'get product orders success', orders);
  } catch (error) {
    return next(error);
  }
});

// การสั่งซื้อย้ายไปที่ POST /api/v1/orders แล้ว (สั่งได้หลายสินค้าใน Order เดียว)

module.exports = router;