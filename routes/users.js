var express = require('express');
var router = express.Router();
var userSchema = require('../models/user.model');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const middleware = require('../middleware/token.middleware')

const JWT_SECRET = process.env.JWT_SECRET || "1234";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public/images/');
  },
  filename: (req, file, cb) => {
    const uniq = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniq);
  }
});

const upload = multer({ storage: storage });

function signToken(user) {
  return jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "1h" });
}

// ตัด password ออกก่อนส่งกลับ
function toPublic(user) {
  const obj = user.toObject();
  delete obj.password;
  return obj;
}

// แปลง error เป็น status code ที่เหมาะสม
function sendError(res, error) {
  if (error.code === 11000) return res.status(409).send({ message: 'email already exists.' });
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).send({ message: error.message });
  }
  res.status(500).send({ message: error.message });
}

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).send({ message: 'invalid id' });
  }
  next();
}

// อนุญาตเฉพาะเจ้าของบัญชี (id ใน token ต้องตรงกับ :id)
function onlySelf(req, res, next) {
  if (String(req.auth.id) !== req.params.id) {
    return res.status(403).send({ message: 'you can only modify your own account.' });
  }
  next();
}

/* GET users listing. */
router.get('/', async function (req, res) {
  try {
    let users = await userSchema.find({}).select('-password');
    res.send(users);
  } catch (error) {
    sendError(res, error);
  }
});

router.get('/:id', checkId, async function (req, res) {
  try {
    let user = await userSchema.findById(req.params.id).select('-password');
    if (!user) return res.status(404).send({ message: 'user not found' });
    res.send(user);
  } catch (error) {
    sendError(res, error);
  }
});

/* REGISTER - POST /users (ไม่ต้องใช้ token) */
router.post('/', upload.single('image'), async function (req, res) {
  try {
    let { name, age, email, phone, password } = req.body;
    if (!email || !password) {
      return res.status(400).send({ message: 'email and password are required.' });
    }

    let user = new userSchema({
      name: name,
      age: age,
      email: email,
      phone: phone,
      password: await bcrypt.hash(password, 10),
      image: req.file ? req.file.filename : undefined
    });

    await user.save();
    res.status(201).send({ token: signToken(user), user: toPublic(user) });
  } catch (error) {
    sendError(res, error);
  }
});

/* LOGIN - POST /users/login  body: { email, password } */
router.post('/login', async function (req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).send({ message: 'email and password are required.' });
    }

    const user = await userSchema.findOne({ email: String(email).trim().toLowerCase() });
    // ไม่บอกว่าผิดที่ email หรือ password เพื่อไม่ให้เดาได้ว่ามี email นี้ในระบบ
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).send({ message: 'invalid email or password.' });
    }

    res.send({ token: signToken(user) });
  } catch (error) {
    sendError(res, error);
  }
});

/* UPDATE - PUT /users/:id (ต้อง login และแก้ได้เฉพาะบัญชีตัวเอง) */
router.put('/:id', middleware, checkId, onlySelf, upload.single('image'), async function (req, res) {
  try {
    const update = {};
    for (const key of ['name', 'age', 'email', 'phone']) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    // hash ก่อนบันทึก ไม่งั้น login (bcrypt.compare) จะใช้ไม่ได้
    if (req.body.password) update.password = await bcrypt.hash(req.body.password, 10);
    if (req.file) update.image = req.file.filename;

    let user = await userSchema.findByIdAndUpdate(req.params.id, update, {
      returnDocument: 'after',
      runValidators: true
    }).select('-password');

    if (!user) return res.status(404).send({ message: 'user not found' });
    res.send(user);
  } catch (error) {
    sendError(res, error);
  }
});

/* DELETE - DELETE /users/:id (ต้อง login และลบได้เฉพาะบัญชีตัวเอง) */
router.delete('/:id', middleware, checkId, onlySelf, async function (req, res) {
  try {
    let user = await userSchema.findByIdAndDelete(req.params.id).select('-password');
    if (!user) return res.status(404).send({ message: 'user not found' });
    res.send({ message: 'deleted', user: user });
  } catch (error) {
    sendError(res, error);
  }
});

module.exports = router;
