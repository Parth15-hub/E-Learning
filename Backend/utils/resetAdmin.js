const dotenv = require("dotenv");
const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

const resetAdmin = async () => {
  try {
    await connectDB();

    const admin = await User.findOne({ email: "admin@elearning.com" }).select("+password");

    if (!admin) {
      await User.create({
        name: "Admin User",
        email: "admin@elearning.com",
        password: "admin123456",
        role: "admin",
        onboardingCompleted: true,
        isActive: true
      });

      console.log("✅ Admin created successfully");
    } else {
      admin.name = "Admin User";
      admin.password = "admin123456";
      admin.role = "admin";
      admin.onboardingCompleted = true;
      admin.isActive = true;

      await admin.save();

      console.log("✅ Admin password reset successfully");
    }

    console.log("Email: admin@elearning.com");
    console.log("Password: admin123456");

    process.exit(0);
  } catch (error) {
    console.error("❌ Admin reset failed:", error.message);
    process.exit(1);
  }
};

resetAdmin();