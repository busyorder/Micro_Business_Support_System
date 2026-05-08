const express = require("express");
const Customer = require("../models/Customer");
const router = express.Router();

// ADD CUSTOMER
router.post("/", async (req, res) => {
    await Customer.create(req.body);
    res.json({ success: true });
});

// GET CUSTOMERS
router.get("/:userId", async (req, res) => {
    const data = await Customer.find({ userId: req.params.userId });
    res.json(data);
});

module.exports = router;
