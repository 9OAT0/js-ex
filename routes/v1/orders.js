const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
const send = require('../../utils/response');

/* แสดง Order ทุกรายการ - GET /api/v1/orders */
router.get('/', async function (req, res) {
  try {
    const orders = await Order.find({}).populate('product', 'name price'); // แนบชื่อ/ราคาสินค้ามาด้วย
    return send(res, 200, orders);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

module.exports = router;
