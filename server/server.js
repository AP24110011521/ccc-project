require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./config/db");

const port = process.env.PORT || 5000;

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`Smart Route Planner API listening on port ${port}`);
  });
}

startServer();
