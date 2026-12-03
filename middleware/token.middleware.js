const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || '1234';

module.exports = (req, res, next) => {
    // รับได้ทั้ง "Bearer <token>" และ "<token>"
    const header = req.headers.authorization;
    if (!header) return res.status(401).send({ message: 'token required.' });

    const token = header.startsWith('Bearer ') ? header.slice(7) : header;

    try {
        req.auth = jwt.verify(token, JWT_SECRET); // เช่น { id, iat, exp }
        next();
    } catch (error) {
        return res.status(401).send({ message: 'invalid or expired token.' });
    }
}
