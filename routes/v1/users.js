const express = require('express');
const router = express.Router();
const User = require('../../models/user.model');
const send = require('../../utils/response');

/* Approve สมาชิก - PUT /api/v1/users/:id/approve */
router.put('/:id/approve', async function (req, res) {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { approve: true }, { returnDocument: 'after' })
      .select('-password');
    if (!user) return send(res, 400, null, 'user not found');
    return send(res, 200, user);
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

module.exports = router;
