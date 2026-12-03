const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    name: { type : String },
    age: { type : Number },
    email: { type : String },
    phone: { type : String },
    password: { type : String }
}, {
    timestamps : true
})

module.exports = mongoose.model('User', userSchema);