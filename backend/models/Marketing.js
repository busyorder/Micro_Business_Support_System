const mongoose = require("mongoose");

const MarketingSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },
        category: {
            type: String,
            trim: true,
            default: "General"
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        purpose: {
            type: String,
            trim: true,
            default: "Marketing"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Marketing", MarketingSchema);
