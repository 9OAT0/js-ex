const express = require('express');
const router = express.Router();
const auth = require('../../middleware/token.middleware');
const response = require('../../utils/response');

// ไม่ต้อง login: /login, /register
router.use('/', require('./auth'));

// ต้อง login (ได้ token หลังถูก approve แล้วเท่านั้น)
router.use('/users', auth, require('./users'));
router.use('/products', auth, require('./products'));
router.use('/orders', auth, require('./orders'));

// path ที่ไม่มีใน /api/v1
router.use(function (req, res) {
  return res.status(404).send({ status: 404, message: 'not found', data: null });
});

module.exports = router;
