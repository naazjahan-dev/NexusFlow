
const dns = require("dns");
const mongoose = require("mongoose");

// Configure DNS resolvers for MongoDB Atlas SRV records.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      throw new Error("MONGODB_URI is not set. Check backend/.env");
    }

    const timeout = Number(process.env.DB_TIMEOUT) || 10000;

    await mongoose.connect(uri, {
      family: 4,
      serverSelectionTimeoutMS: timeout,
    });

    console.log("MongoDB connected successfully");
    console.log(`Database host: ${mongoose.connection.host}`);
    console.log(`Connection state: ${mongoose.connection.readyState}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
