const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const Onboarding = require("../models/Onboarding");
const { protect } = require("../middleware/authMiddleware");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d"
  });

// @POST /api/auth/register
router.post(
  "/register",
  [
    body("name")
      .trim()
      .isLength({ min: 2 })
      .withMessage("Name must be at least 2 characters"),

    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Invalid email"),

    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),

    body("role")
      .optional()
      .isIn(["student", "instructor"])
      .withMessage("Role must be either student or instructor")
  ],
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role } = req.body;

    try {
      const existing = await User.findOne({ email });

      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      // Public registration should not allow admin
      const userRole =
        role && ["student", "instructor"].includes(role)
          ? role
          : "student";

      console.log("REGISTER BODY:", req.body);
      console.log("ROLE RECEIVED:", role);
      console.log("ROLE SAVING:", userRole);

      const user = await User.create({
        name,
        email,
        password,
        role: userRole
      });

      // Create onboarding only for student users
      if (user.role === "student") {
        await Onboarding.create({ user: user._id });
      }

      const token = generateToken(user._id);

      const userObj = user.toJSON();
      delete userObj.password;

      res.status(201).json({
        token,
        user: userObj
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        message: err.message || "Server error during registration"
      });
    }
  }
);

// @POST /api/auth/login
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Invalid email"),

    body("password")
      .notEmpty()
      .withMessage("Password is required")
  ],
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = await User.findOne({ email }).select("+password");

      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({
          message: "Invalid email or password"
        });
      }

      if (user.isActive === false) {
        return res.status(403).json({
          message: "Account has been deactivated"
        });
      }

      const token = generateToken(user._id);

      const userObj = user.toJSON();
      delete userObj.password;

      res.json({
        token,
        user: userObj
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        message: "Server error during login"
      });
    }
  }
);

// @GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("enrolledCourses", "title image category level instructor");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      user
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Server error"
    });
  }
});

// @PUT /api/auth/profile
router.put(
  "/profile",
  protect,
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage("Name must be at least 2 characters"),

    body("bio")
      .optional()
      .isLength({ max: 500 })
      .withMessage("Bio cannot be more than 500 characters")
  ],
  async (req, res) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, bio, avatar } = req.body;

      const updates = {};

      if (name) updates.name = name;
      if (bio !== undefined) updates.bio = bio;
      if (avatar) updates.avatar = avatar;

      // Do not allow role update from profile route
      const user = await User.findByIdAndUpdate(
        req.user._id,
        updates,
        {
          new: true,
          runValidators: true
        }
      ).select("-password");

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      res.json({
        user
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        message: "Server error updating profile"
      });
    }
  }
);

module.exports = router;