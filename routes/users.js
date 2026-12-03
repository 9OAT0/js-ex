var express = require('express');
var router = express.Router();
var userSchema = require('../models/user.model');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const middleware = require('../middleware/token.middleware')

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
/* GET users listing. */
router.get('/', async function (req, res, next) {
  try{
    let users = await userSchema.find({})
    res.send(users);
  }catch {
    res.send('error');
  }
});

router.get('/:id' , async function(req,res, next){
  try{
    let { id } = req.params;
    let user = await userSchema.findById(id);
    res.send(user);
  }catch(error){
    res.send(error);
  }
})

router.post('/' , [middleware, upload.single('image')] , async function(req,res, next) {
  try{
    let { name, age, email, phone, password } = req.body;

    let user = new userSchema({
      name : name,
      age : age,
      email : email,
      phone : phone,
      password : await bcrypt.hash(password, 10)
    });

    let token = await jwt.sign({ id : user._id }, "1234", { expiresIn: "1h" })

    await user.save();
    // console.log('success => ', token)
    res.send(`success => ${token}`);

  }catch(error){
    res.send(error);
  }
});

router.put('/:id' , async function(req,res, next){
  try{

    let { id } = req.params
    let { name, age, email, phone, password } = req.body;

    let user = await userSchema.findByIdAndUpdate(id ,{
      name: name,
      age: age,
      email: email,
      phone: phone,
      password : password
    }, { new: true });

    res.send(user)

  } catch (error) {
    res.send(error);
  }
});

router.delete('/:id' , async function(req,res, next){
  try{

    let { id } = req.params;
    let user = await userSchema.findByIdAndDelete(id);
    res.send(user);

  } catch(error){
    res.send(error);
  }
})
module.exports = router;
