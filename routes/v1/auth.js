const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../../models/user.model');
const send = require('../../utils/response');

router.post('/register', async function (req, res, next) {
  try {
    const { name, age, phone, password } = req.body;
    if (typeof req.body.email !== 'string' || typeof password !== 'string') {
      return send(res, 400, 'email and password are required and must be text.');
    }
    const email = req.body.email.trim().toLowerCase();
    if (!email || !password) return send(res, 400, 'email and password are required.');

    if (await User.exists({ email })) return send(res, 400, 'email already exists.');

    // user คนแรกของระบบ approve
    const isFirstUser = (await User.countDocuments()) === 0;

    const user = await User.create({
      name, age, email, phone,
      password: await bcrypt.hash(password, 10),
      approve: isFirstUser
    });

    const data = user.toObject();
    delete data.password; // ไม่ส่ง password กลับ

    if (user.approve)
      return send(res, 201, 'register success, congratulation your first member got approve automatically', data);

    return send(res, 201, 'register success.', data);
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async function (req, res, next) {
  try {
    const { password } = req.body;
    if (typeof req.body.email !== 'string' || typeof password !== 'string') {
      return send(res, 400, 'email and password are required and must be text.');
    }
    const email = req.body.email.trim().toLowerCase();
    if (!email || !password) return send(res, 400, 'email and password are required.');

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return send(res, 401, 'invalid email or password.');
    }
    if (!user.approve) return send(res, 401, 'waiting for approval.');

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return send(res, 200, 'login success.', { token: token });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;