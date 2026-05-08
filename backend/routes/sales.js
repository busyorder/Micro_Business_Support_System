const express = require("express");
const Sales = require("../models/Sales");

const router = express.Router();

/* =========================
   ADD SALE
========================= */
router.post("/", async (req, res) => {
    try {
        const { userId, productId, productName, quantity, amount } = req.body;

        if (!userId || !productId || !productName) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields"
            });
        }

        if (!quantity || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid quantity"
            });
        }

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid amount"
            });
        }

        const newSale = new Sales({
            userId,
            productId,
            productName,
            quantity,
            amount
        });

        await newSale.save();

        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

/* =========================
   GET SALES BY USER
========================= */
router.get("/:userId", async (req, res) => {
    try {
        const data = await Sales.find({
            userId: req.params.userId
        }).sort({ createdAt: -1 });

        res.json(data);
    } catch (err) {
        res.status(500).json([]);
    }
});

/* =========================
   UPDATE SALE
========================= */
router.put("/:id", async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({
                success: false,
                message: "Amount is required"
            });
        }

        await Sales.findByIdAndUpdate(
            req.params.id,
            { amount },
            { new: true }
        );

        res.json({ success: true });

    } catch (err) {
        res.status(500).json({ success: false });
    }
});

/* =========================
   DELETE SALE
========================= */
router.delete("/:id", async (req, res) => {
    try {
        await Sales.findByIdAndDelete(req.params.id);

        res.json({ success: true });

    } catch (err) {
        res.status(500).json({ success: false });
    }
});

module.exports = router;
