var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors =  require('cors');
require('dotenv').config();
require('./db.js');
var send = require('./utils/response');

var indexRouter = require('./routes/index');
var apiV1Router = require('./routes/v1');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/api/v1', apiV1Router);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler: ตอบเป็น JSON รูปแบบเดียวกับ API { status, message, data }
app.use(function(err, req, res, next) {
  // ผู้ใช้ส่งข้อมูลผิด -> 400
  const isBadRequest =
    err.name === 'ValidationError' ||  // ข้อมูลไม่ผ่านเงื่อนไขใน model
    err.name === 'CastError' ||        // ชนิดข้อมูลผิด เช่น id ไม่ถูกรูปแบบ
    err.name === 'MulterError' ||      // อัปโหลดไฟล์ผิด เช่น ชื่อช่องไม่ตรง
    err.code === 11000;                // ข้อมูลซ้ำ เช่น email
  if (isBadRequest) return send(res, 400, err.message);

  // นอกนั้นไม่ทราบสาเหตุ -> 500 (ดูรายละเอียดใน terminal ไม่ส่งให้ผู้ใช้)
  const status = err.status || 500;
  if (status >= 500) {
    console.error(err);
    return send(res, status, 'internal server error');
  }
  return send(res, status, err.message);
});

module.exports = app;
