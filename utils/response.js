// รูปแบบ response เดียวกันทุก endpoint: { status, message, data }
//   200 สำเร็จ | 201 สร้างสำเร็จ | 400 ไม่สำเร็จ | 401 ไม่มีสิทธิ์ | 500 ไม่ทราบสาเหตุ
function send(res, status, message, data) {
    return res.status(status).send({
        status: status,
        message: message,
        data: data === undefined ? null : data
    });
}

module.exports = {
    ok: (res, data, message = 'success') => send(res, 200, message, data),
    created: (res, data, message = 'success') => send(res, 201, message, data),
    badRequest: (res, message, data = null) => send(res, 400, message, data),
    unauthorized: (res, message) => send(res, 401, message, null),
    serverError: (res, error) => send(res, 500, error && error.message ? error.message : 'internal server error', null),

    // ใช้ใน catch: error จากข้อมูลที่ส่งมาผิด = 400, อย่างอื่น = 500
    error: (res, error) => {
        if (error.code === 11000) return send(res, 400, 'email already exists.', null);
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return send(res, 400, error.message, null);
        }
        return send(res, 500, error.message || 'internal server error', null);
    }
};
