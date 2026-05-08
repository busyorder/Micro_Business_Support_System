const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        image: {
            type: String
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
