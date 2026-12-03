// ส่ง response รูปแบบเดียวกันทุก endpoint: { status, message, data }
//   200 สำเร็จ | 201 สร้างสำเร็จ | 400 ไม่สำเร็จ | 401 ไม่มีสิทธิ์ | 500 ไม่ทราบสาเหตุ
module.exports = (res, status, data = null, message = 'success') =>
    res.status(status).send({ status, message, data });
