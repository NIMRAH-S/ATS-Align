import "../loadEnv.js";
import { connectDB } from "../config/db.js";

async function testAppConnection() {
  console.log("Starting App-style connection test...");
  await connectDB();
  console.log("Connection test finished.");
  process.exit(0);
}

testAppConnection();
