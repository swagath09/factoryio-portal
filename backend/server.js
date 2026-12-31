require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

require("./src/config/schema");

// API routes
app.use("/api/dashboard", require("./src/routes/dashboard"));
app.use("/api/projects", require("./src/routes/projects"));
app.use("/api/production", require("./src/routes/production"));
app.use("/api/quality", require("./src/routes/quality"));
app.use("/api/inventory", require("./src/routes/inventory"));
app.use("/api/suppliers", require("./src/routes/suppliers"));
app.use("/api/service", require("./src/routes/service"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FactoryIO Manufacturing Excellence API is running",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`FactoryIO API running at http://localhost:${PORT}`);
});