const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Product = require('../models/product.model');
const auth = require('../middleware/token.middleware');

// ตรวจว่า id เป็น ObjectId ที่ถูกต้องก่อน query
function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).send({ message: 'invalid id' });
  }
  next();
}

/* READ ALL - GET /products */
router.get('/', async function (req, res) {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.send(products);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

/* READ ONE - GET /products/:id */
router.get('/:id', checkId, async function (req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send({ message: 'product not found' });
    res.send(product);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

/* CREATE - POST /products */
router.post('/', auth, async function (req, res) {
  try {
    const { name, price, stock, description } = req.body;
    const product = new Product({ name, price, stock, description });
    await product.save();
    res.status(201).send(product);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

/* UPDATE - PUT /products/:id */
router.put('/:id', auth, checkId, async function (req, res) {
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
    if (!product) return res.status(404).send({ message: 'product not found' });
    res.send(product);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

/* DELETE - DELETE /products/:id */
router.delete('/:id', auth, checkId, async function (req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).send({ message: 'product not found' });
    res.send({ message: 'deleted', product });
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;
