const express = require('express');
const router = express.Router();
const Order = require('../../models/order.model');
const send = require('../../utils/response');
 
/* แสดง Order ทุกรายการของร้านนั้น - GET /api/v1/orders */
router.get('/', async function (req, res) {
  try {
    const orders = await Order.find({ user: req.auth.id }).populate('product');
    return send(res, 200, orders);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

module.exports = router;
