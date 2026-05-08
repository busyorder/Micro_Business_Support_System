const express = require("express");
const cors = require("cors");
const path = require("path");
require("./config/db");

const app = express();
const PORT = 3000;

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   SERVE FRONTEND FILES
========================= */
app.use(express.static(path.join(__dirname, "public")));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* =========================
   API ROUTES
========================= */
app.use("/auth", require("./routes/auth"));

app.use("/business", require("./routes/business"));
app.use("/customers", require("./routes/customer"));
app.use("/products", require("./routes/product"));
app.use("/sales", require("./routes/sales"));
app.use("/expense", require("./routes/expense"));
app.use("/marketing", require("./routes/marketing"));


/* =========================
   404 HANDLER
========================= */
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

/* =========================
   SERVER START
========================= */
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
