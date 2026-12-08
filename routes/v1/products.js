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

    const orders = await Order.find({ product: product._id });
    return send(res, 200, 'get product orders success', orders);
  } catch (error) {
    return next(error);
  }
});

// เพิ่ม Order ใน Product - POST /api/v1/products/:id/orders  body: { quantity }
router.post('/:id/orders', async function (req, res, next) {
  try {
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) 
      return send(res, 400, 'quantity must be a whole number of at least 1.');

    const product = await Product.findById(req.params.id);
    if (!product) return send(res, 400, 'product not found');

    // Order เกินกว่าใน Stock -> ไม่สามารถเพิ่ม Order ได้
    if (quantity > product.stock) {
      return send(res, 400, `not enough stock (in stock: ${product.stock}).`);
    }

    // ตัด stock: เช็ก "stock ยังพอ" และลด stock ในคำสั่งเดียว
    // ถ้ามีคนสั่งตัดหน้าไปก่อนจน stock ไม่พอแล้ว คำสั่งนี้จะไม่เจอ product (ได้ null)
    const updated = await Product.findOneAndUpdate(
      { _id: product._id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { returnDocument: 'after' }
    );
    if (!updated) return send(res, 400, 'not enough stock.');

    const order = await Order.create({
      product: product._id,
      quantity: quantity,
      price: product.price,
      total: product.price * quantity
    });
    return send(res, 201, 'add order successfully', order);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;