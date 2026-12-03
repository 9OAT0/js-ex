const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
const response = require('../../utils/response');

/* แสดง Order ทุกรายการ - GET /api/v1/orders */
router.get('/', async function (req, res) {
  try {
    const orders = await Order.find({})
      .populate('product', 'name price')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    return response.ok(res, orders);
  } catch (error) {
    return response.error(res, error);
  }
});

module.exports = router;
