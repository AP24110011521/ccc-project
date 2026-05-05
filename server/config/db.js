const mongoose = require("mongoose");

let mongoAvailable = false;

async function connectDB() {
  const mongoUri =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart-route-planner";

  try {
    await mongoose.connect(mongoUri);
    mongoAvailable = true;
    console.log(`MongoDB connected at ${mongoUri}`);
  } catch (error) {
    mongoAvailable = false;
    console.warn(
      `MongoDB connection failed. Route optimization will still work, but saved routes are disabled. ${error.message}`
    );
  }
}

function isMongoAvailable() {
  return mongoAvailable && mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  isMongoAvailable,
};

