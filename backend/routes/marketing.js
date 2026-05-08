const express = require("express");
const Marketing = require("../models/Marketing");

const router = express.Router();

/* =========================
   ADD MARKETING EXPENSE
========================= */
router.post("/", async (req, res) => {
    try {
        const { userId, category, amount } = req.body;

        const parsedAmount = Number(amount);

        if (!userId || !category || isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid input data"
            });
        }

        const marketing = await Marketing.create({
            userId,
            category,
            amount: parsedAmount
        });

        res.json({ success: true, marketing });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/* =========================
   GET MARKETING DATA BY USER
========================= */
router.get("/:userId", async (req, res) => {
    try {
        const marketing = await Marketing.find({
            userId: req.params.userId
        }).sort({ createdAt: -1 });

        res.json(marketing);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/* =========================
   UPDATE MARKETING
========================= */
router.put("/:id", async (req, res) => {
    try {
        const { category, amount } = req.body;

        const parsedAmount = Number(amount);

        if (!category || isNaN(parsedAmount) || parsedAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid data"
            });
        }

        await Marketing.findByIdAndUpdate(
            req.params.id,
            { category, amount: parsedAmount },
            { new: true }
        );

        res.json({ success: true });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/* =========================
   DELETE MARKETING
========================= */
router.delete("/:id", async (req, res) => {
    try {
        await Marketing.findByIdAndDelete(req.params.id);

        res.json({ success: true });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
