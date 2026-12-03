const express = require('express');
const router = express.Router();
const User = require('../../models/user.model');
const checkId = require('../../middleware/checkId.middleware');
const response = require('../../utils/response');

/* Approve สมาชิก - PUT /api/v1/users/:id/approve  (ต้อง login ด้วยบัญชีที่ approve แล้ว) */
router.put('/:id/approve', checkId, async function (req, res) {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { approve: true },
      { returnDocument: 'after' }
    ).select('-password');

    if (!user) return response.badRequest(res, 'user not found');
    return response.ok(res, user);
  } catch (error) {
    return response.error(res, error);
  }
});

module.exports = router;
