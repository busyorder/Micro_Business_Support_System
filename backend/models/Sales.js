const mongoose = require("mongoose");

const salesSchema = new mongoose.Schema({
    userId: String,
    productId: String,
    productName: String,
    quantity: Number,
    amount: Number
}, { timestamps: true });

module.exports = mongoose.model("Sales", salesSchema);