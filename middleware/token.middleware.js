const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        let token = req.headers.auization
        if (!token) return res.status(410).send('invalid token.')
        req.auth = token
        next()
    } catch (error) {
        res.status(500).send(error)
    }
}