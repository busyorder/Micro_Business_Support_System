const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    mobile: String,
    password: String
});

// ✅ SAFE EXPORT (prevents overwrite)
module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
