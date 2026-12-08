const express = require('express');
const router = express.Router();
const auth = require('../../middleware/token.middleware');

router.use('/', require('./auth'));
router.use('/users', require('./users'));

router.use('/products', auth, require('./products'));
router.use('/orders', auth, require('./orders'));

module.exports = router;