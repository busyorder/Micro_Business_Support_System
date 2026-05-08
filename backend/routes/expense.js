const express = require("express");
const Expense = require("../models/Expense");

const router = express.Router();

/* =========================
   ADD EXPENSE
========================= */
router.post("/", async (req, res) => {
    try {
        const { userId, category, amount } = req.body;

        if (!userId || !amount) {
            return res.status(400).json({
                success: false,
                message: "User ID and expense amount are required"
            });
        }

        const expense = await Expense.create({
            userId,
            category,
            amount
        });

        res.json({
            success: true,
            expense
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/* =========================
   GET EXPENSES BY USER
========================= */
router.get("/:userId", async (req, res) => {
    try {
        const expenses = await Expense.find({
            userId: req.params.userId
        }).sort({ createdAt: -1 });

        res.json(expenses);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/* =========================
   UPDATE EXPENSE
========================= */
router.put("/:id", async (req, res) => {
    try {
        const { category, amount } = req.body;

        if (!amount) {
            return res.status(400).json({
                success: false,
                message: "Expense amount is required"
            });
        }

        await Expense.findByIdAndUpdate(
            req.params.id,
            { category, amount },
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
   DELETE EXPENSE
========================= */
router.delete("/:id", async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);

        res.json({ success: true });

    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
