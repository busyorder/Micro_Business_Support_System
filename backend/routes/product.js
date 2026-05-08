const express = require("express");
const multer = require("multer");
const path = require("path");
const Product = require("../models/Product");

const router = express.Router();

/* STORAGE CONFIG */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

/* ADD PRODUCT */
router.post("/", upload.single("image"), async (req, res) => {
    try {

        const { userId, name, price } = req.body;

        if (!userId || !name || !price) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        const product = await Product.create({
            userId,
            name,
            price,
            image: req.file ? req.file.filename : null
        });

        res.json({ success: true, product });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});


/* GET PRODUCTS */
router.get("/:userId", async (req, res) => {
    const products = await Product.find({
        userId: req.params.userId
    }).sort({ createdAt: -1 });

    res.json(products);
});

router.delete("/:id", async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

module.exports = router;
