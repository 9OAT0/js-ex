const mongoose = require('mongoose');
const response = require('../utils/response');

// ตรวจว่า :id เป็น ObjectId ที่ถูกต้องก่อน query
module.exports = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return response.badRequest(res, 'invalid id');
    }
    next();
}
