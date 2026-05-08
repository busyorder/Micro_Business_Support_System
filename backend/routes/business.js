const express = require("express");
const router = express.Router();
const Business = require("../models/Business");

/* ===============================
   CREATE NEW BUSINESS
================================ */
router.post("/", async (req, res) => {
    try {
        const business = new Business({
            userId: req.body.userId,
            businessName: req.body.businessName,
            ownerName: req.body.ownerName,
            businessType: req.body.businessType,
            contact: req.body.contact,
            role: req.body.role || "client"
        });

        await business.save();   // ALWAYS creates new

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

/* ===============================
   GET BUSINESSES BY USER
================================ */
router.get("/:userId", async (req, res) => {
    try {
        const businesses = await Business.find({
            userId: req.params.userId
        }).sort({ createdAt: -1 });

        res.json(businesses);
    } catch (err) {
        console.error(err);
        res.status(500).json([]);
    }
});

/* ===============================
   DELETE BUSINESS
================================ */
router.delete("/:id", async (req, res) => {
    try {
        await Business.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
});

module.exports = router;
