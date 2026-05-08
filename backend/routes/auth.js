const express = require("express");
const router = express.Router();
const User = require("../models/User");

/* =========================
   REGISTER
========================= */
router.post("/register", async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        const exists = await User.findOne({ email });
        if (exists) {
            return res.json({
                success: false,
                message: "Email already registered"
            });
        }

        await new User({ name, email, mobile, password }).save();

        res.json({
            success: true,
            message: "Registered successfully"
        });

    } catch (err) {
        res.json({
            success: false,
            message: "Registration error"
        });
    }
});

/* =========================
   LOGIN  ✅ SEND NAME
========================= */
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email, password });

        if (!user) {
            return res.json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // ✅ THIS FIXES "Welcome, undefined"
        res.json({
            success: true,
            userId: user._id,
            name: user.name
        });

    } catch (err) {
        res.json({
            success: false,
            message: "Login error"
        });
    }
});

module.exports = router;
