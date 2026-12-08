const express = require('express');
const router = express.Router();
const User = require('../../models/user.model');
const send = require('../../utils/response');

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
