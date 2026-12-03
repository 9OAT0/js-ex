const jwt = require('jsonwebtoken');
const send = require('../utils/response');

module.exports = (req, res, next) => {
    // header: "Authorization: Bearer <token>"
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token) return send(res, 401, null, 'token required.');

    try {
        req.auth = jwt.verify(token, process.env.JWT_SECRET); // { id, iat, exp }
        next();
    } catch (error) {
        return send(res, 401, null, 'invalid or expired token.');
    }
}
