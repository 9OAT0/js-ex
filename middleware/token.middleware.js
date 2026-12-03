const jwt = require('jsonwebtoken');
const response = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || '1234';

module.exports = (req, res, next) => {
    // รับได้ทั้ง "Bearer <token>" และ "<token>"
    const header = req.headers.authorization;
    if (!header) return response.unauthorized(res, 'token required.');

    const token = header.startsWith('Bearer ') ? header.slice(7) : header;

    try {
        req.auth = jwt.verify(token, JWT_SECRET); // { id, iat, exp }
        next();
    } catch (error) {
        return response.unauthorized(res, 'invalid or expired token.');
    }
}
