const express = require('express');
const router = express.Router();
const User = require('../../models/user.model');
const send = require('../../utils/response');
const auth = require('../../middleware/token.middleware');

// ดูสมาชิกทั้งหมด - GET /api/v1/users (ต้อง login ก่อน เพราะมีอีเมลของทุกคน)
// เรียงคนที่ยังไม่ approve ขึ้นก่อน แล้วค่อยเรียงตามวันที่สมัคร
router.get('/', auth, async function (req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ approve: 1, createdAt: 1 });
    return send(res, 200, 'get users success', users);
  } catch (error) {
    return next(error);
  }
});

// Approve สมาชิก - PUT /api/v1/users/:id/
router.put('/:id/approve', async function (req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { approve: true }, { returnDocument: 'after' })
      .select('-password');
    if (!user) return send(res, 400, 'user not found');
    return send(res, 200, `approve user ${user.name} success `, user);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
