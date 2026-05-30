import "../loadEnv.js";
import { connectDB } from "../backend/config/db.js";
import User from "../backend/models/User.js";

async function checkAdminUser() {
  await connectDB();
  const email = 'nimrahshahid744@gmail.com';
  const user = await User.findOne({ email });
  
  if (user) {
    console.log("Admin user found:");
    console.log("- ID:", user._id);
    console.log("- Email:", user.email);
    console.log("- Role:", user.role);
    console.log("- Plan:", user.plan);
    console.log("- isEmailVerified:", user.isEmailVerified);
    console.log("- Has Password:", !!user.password);
  } else {
    console.log("Admin user NOT found with email:", email);
    
    // Try case-insensitive search
    const ciUser = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (ciUser) {
      console.log("Found user with different casing:", ciUser.email);
    }
  }
  process.exit(0);
}

checkAdminUser();
