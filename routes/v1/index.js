const express = require('express');
const router = express.Router();
const auth = require('../../middleware/token.middleware');

// ไม่ต้อง login
router.use('/', require('./auth'));          // /login, /register
router.use('/users', require('./users'));    // /users/:id/approve

// ต้อง login (ได้ token หลังถูก approve แล้วเท่านั้น)
router.use('/products', auth, require('./products'));
router.use('/orders', auth, require('./orders'));

module.exports = router;
