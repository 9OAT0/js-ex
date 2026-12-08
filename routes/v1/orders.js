const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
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

module.exports = router;