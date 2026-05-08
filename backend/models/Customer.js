const mongoose = require("mongoose");

const CustomerSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    phone: String,
    email: String
});

module.exports = mongoose.model("Customer", CustomerSchema);
