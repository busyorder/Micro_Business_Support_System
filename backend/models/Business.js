const mongoose = require("mongoose");

const BusinessSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    businessName: { type: String, required: true },
    ownerName: { type: String, required: true },
    businessType: String,
    contact: String,
    role: { type: String, default: "client" } // my | partner | client
}, { timestamps: true });

module.exports = mongoose.model("Business", BusinessSchema);
