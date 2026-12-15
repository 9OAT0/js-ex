const mongoose = require('mongoose');
const { Schema } = mongoose;

// สินค้า 1 รายการใน Order
// เก็บ name กับ price ไว้ด้วย: ถ้าภายหลังแก้ราคาหรือลบสินค้า Order เก่ายังแสดงถูก
const itemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true }
}, { _id: false })

// 1 Order มีได้หลายสินค้า (items) และยอดรวมทั้ง Order (total)
const orderSchema = new Schema({
    items: { type: [itemSchema], required: true },
    total: { type: Number, required: true }
}, {
    timestamps: true
})

module.exports = mongoose.model('Order', orderSchema);
