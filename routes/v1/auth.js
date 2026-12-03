const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../../models/user.model');
const send = require('../../utils/response');

// ตัด password ออกก่อนส่งกลับ
function toPublic(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

/* สมัครสมาชิก - POST /api/v1/register  body: { email, password, name?, age?, phone? } */
router.post('/register', async function (req, res) {
  try {
    const { name, age, phone, password } = req.body;
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !password) return send(res, 400, null, 'email and password are required.');

    if (await User.exists({ email })) return send(res, 400, null, 'email already exists.');

    const user = await User.create({
      name, age, email, phone,
      password: await bcrypt.hash(password, 10)   // approve = false (ค่าเริ่มต้น) ต้องรอ approve
    });
    return send(res, 201, toPublic(user));
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

/* เข้าสู่ระบบ - POST /api/v1/login  body: { email, password } */
router.post('/login', async function (req, res) {
  try {
    const { password } = req.body;
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !password) return send(res, 400, null, 'email and password are required.');

    const user = await User.findOne({ email });
    // ไม่บอกว่าผิดที่ email หรือ password เพื่อไม่ให้เดาได้ว่ามี email นี้ในระบบ
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return send(res, 401, null, 'invalid email or password.');
    }
    if (!user.approve) return send(res, 401, null, 'waiting for approval.');

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return send(res, 200, { token, user: toPublic(user) });
  } catch (error) {
    return send(res, 400, null, error.message);
  }
});

module.exports = router;
