const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../../models/user.model');
const response = require('../../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || '1234';

// ตัด password ออกก่อนส่งกลับ
function toPublic(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

/* สมัครสมาชิก - POST /api/v1/register  body: { email, password, name?, age?, phone? } */
router.post('/register', async function (req, res) {
  try {
    const { name, age, email, phone, password } = req.body;
    if (!email || !password) {
      return response.badRequest(res, 'email and password are required.');
    }

    // ถ้ายังไม่มีใครถูก approve เลย ให้คนแรก approve อัตโนมัติ (เป็นคนคอย approve คนอื่น)
    const hasApprovedUser = await User.exists({ approve: true });

    const user = new User({
      name, age, email, phone,
      password: await bcrypt.hash(password, 10),
      approve: !hasApprovedUser
    });
    await user.save();

    const message = user.approve ? 'success' : 'success, waiting for approval';
    return response.created(res, toPublic(user), message);
  } catch (error) {
    return response.error(res, error);
  }
});

/* เข้าสู่ระบบ - POST /api/v1/login  body: { email, password } */
router.post('/login', async function (req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return response.badRequest(res, 'email and password are required.');
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    // ไม่บอกว่าผิดที่ email หรือ password เพื่อไม่ให้เดาได้ว่ามี email นี้ในระบบ
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return response.unauthorized(res, 'invalid email or password.');
    }
    if (!user.approve) {
      return response.unauthorized(res, 'waiting for approval.');
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1h' });
    return response.ok(res, { token: token, user: toPublic(user) });
  } catch (error) {
    return response.error(res, error);
  }
});

module.exports = router;
