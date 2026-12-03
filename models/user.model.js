const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
    name: { type : String },
    age: { type : Number },
    email: { type : String, required : true, unique : true, trim : true, lowercase : true },
    phone: { type : String },
    password: { type : String, required : true },
    image: { type : String }
}, {
    timestamps : true
})

module.exports = mongoose.model('User', userSchema);