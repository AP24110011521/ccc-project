const cors = require("cors");
const express = require("express");
const routeRoutes = require("./routes/routeRoutes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "1mb" }));

app.use("/", routeRoutes);

app.use((error, req, res, next) => {
  const message = error.message || "Unexpected server error.";
  const statusCode =
    error.statusCode ||
    (message.includes("Invalid") || message.includes("At least two")
      ? 400
      : message.includes("failed") || message.includes("unavailable")
        ? 502
        : 500);

  res.status(statusCode).json({
    message,
    statusCode,
  });
});

module.exports = app;
