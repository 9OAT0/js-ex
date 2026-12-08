// ส่ง response รูปแบบเดียวกันทุก endpoint: { status, message, data }
//
// status ที่ใช้:
//   200 = สำเร็จ
//   201 = สร้างข้อมูลสำเร็จ
//   400 = ไม่สำเร็จ (ข้อมูลผิด / ไม่พบข้อมูล)
//   401 = ไม่มีสิทธิ์ (ไม่มี token / token ผิด)
//   500 = ไม่ทราบสาเหตุ

// data ที่ส่งกลับ (ตาม flowchart):
//   หลายรายการ ไม่มีข้อมูล  -> []              200
//   หลายรายการ มีข้อมูล     -> [{...}, {...}]  200
//   รายการเดียว ไม่พบข้อมูล  -> null            400  (ไม่ส่ง data มา = null)
//   รายการเดียว พบข้อมูล    -> {...}           200
//   บันทึกสำเร็จ            -> {...}           201
function send(res, status, message, data = null) {
    const body = {
        status: status,
        message: message || 'success', // ไม่ได้ส่ง message มา -> 'success'
        data: data
    };

    return res.status(status).send(body);
}

module.exports = send;
