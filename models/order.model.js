const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    user: { type: Schema.Types.ObjectId, ref: 'User' },   // คนที่สั่ง (จาก token)
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },              // ราคาต่อชิ้น ณ ตอนสั่ง
    total: { type: Number, required: true }               // price * quantity
}, {
    timestamps: true
})

module.exports = mongoose.model('Order', orderSchema);
