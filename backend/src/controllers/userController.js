import transporter from "../configs/nodemailer.js";
import User from "../models/User.js";
import errorHandler from "../utils/errorHandler.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { generateTokenAndSetCookie } from "../utils/generateToken.js";
import fs from "fs";
import cloudinary from "../configs/cloudinary.js";

// 1. REGISTER USER
export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return next(errorHandler(400, "Name, email, and password are required"));
    }

    // Password length check
    if (password.length < 8) {
      return next(errorHandler(400, "Password must be at least 8 characters"));
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return next(
        errorHandler(409, "An account with this email already exists"),
      );
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate 6-digit verification OTP (100000 - 999999 inclusive)
    const verificationToken = crypto.randomInt(100000, 1000000).toString();
    const verificationTokenExpiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    // Create user (only allow 'user' or 'delivery' on public signup)
    const assignedRole = role === "delivery" ? "delivery" : "user";
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: assignedRole,

      verificationToken,
      verificationTokenExpiresAt,
    });

    // Send verificationToken via Nodemailer
    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Verify your email",
      text: `Welcome to greatStack Website. Your account has been created. Your OTP is: ${verificationToken}`,
    };
    await transporter.sendMail(mailOptions);

    const token = generateTokenAndSetCookie(res, user._id);

    // Remove sensitive fields from response
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.verificationToken;

    res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      token,
      user: userResponse,
    });
  } catch (error) {
    console.error(error.message);
    next(errorHandler(500, "Failed to register"));
  }
};

// 2. VERIFY EMAIL (Using 6-digit OTP)
export const verifyEmail = async (req, res, next) => {
  try {
    const { code } = req.body;

    const user = await User.findOne({
      verificationToken: code,
      verificationTokenExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return next(errorHandler("400", "Invalid or expired verification code"));
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiresAt = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user,
    });
  } catch (error) {
    next(errorHandler(500, "verify Email failed"));
    console.error("verify Email error:", error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return next(errorHandler(400, "All fileds are required"));
    }

    // Password length check
    if (password.length < 8) {
      return next(errorHandler(400, "Password must be at least 8 characters"));
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");

    if (!user) {
      return next(errorHandler(401, "Invalid email or password"));
    }

    // 4. Compare entered password with hashed password in DB
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return next(errorHandler(401, "Invalid email or password"));
    }

    const token = generateTokenAndSetCookie(res, user._id);

    const userResponse = user.toObject();
    delete userResponse.password;
    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: userResponse,
      token,
    });
  } catch (error) {
    console.error(error.message);
    next(errorHandler(500, "Failed to Login"));
  }
};

// CHECK AUTH (Get currently logged-in user)
export const checkAuth = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select(
      "-resetPasswordToken -resetPasswordExpiresAt -verificationToken -verificationTokenExpiresAt",
    );

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Optional: Block suspended or banned users from staying authenticated
    if (user.status === "suspended" || user.status === "banned") {
      return next(errorHandler(403, `Your account is ${user.status}`));
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error in checkAuth:", error.message);
    next(errorHandler(500, "Failed to verify authentication"));
  }
};

// LOGOUT USER
export const logout = async (req, res, next) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Error in logout:", error.message);
    next(errorHandler(500, "Failed to logout"));
  }
};

// Shared projection to exclude sensitive fields
const SENSITIVE_FIELDS =
  "-password -resetPasswordToken -resetPasswordExpiresAt -verificationToken -verificationTokenExpiresAt";

export const updateMyProfile = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body || {};

    // 1. Find the current user
    const user = await User.findById(req.userId);
    if (!user) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return next(errorHandler(404, "User not found"));
    }

    // 2. Build allowed updates (blocks email, password, role, status edits)
    const updates = {};
    if (name !== undefined && name.trim() !== "") {
      updates.name = name.trim();
    }
    if (phone !== undefined) {
      updates.phone = phone.trim();
    }
    if (address !== undefined) {
      updates.address = typeof address === "string" ? address.trim() : address;
    }

    // 3. Handle profile image upload if a file was attached via Multer
    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "image",
      });

      updates.image = uploadResult.secure_url;

      // Remove temporary file from local disk after upload
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    // 4. Update user in database
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true, runValidators: true },
    ).select(SENSITIVE_FIELDS);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    // Clean up local temp file if Cloudinary or DB update fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error("Error in updateMyProfile:", error);
    next(errorHandler(500, error.message || "Failed to update profile"));
  }
};
// 1. GET MY PROFILE (Currently logged-in user)
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select(SENSITIVE_FIELDS);

    if (!user) {
      return next(errorHandler(404, "User profile not found"));
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error in getMyProfile:", error.message);
    next(errorHandler(500, "Failed to fetch profile"));
  }
};

// 3. GET ALL USERS (Admin — supports pagination, search, role & status filters)
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;

    const query = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .select(SENSITIVE_FIELDS)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limitNum),
      currentPage: pageNum,
      users,
    });
  } catch (error) {
    console.error("Error in getAllUsers:", error.message);
    next(errorHandler(500, "Failed to fetch users"));
  }
};

// 4. GET SINGLE USER BY ID (Admin)
export const getSingleUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(errorHandler(400, "Invalid user ID"));
    }

    const user = await User.findById(id).select(SENSITIVE_FIELDS);

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error in getSingleUser:", error.message);
    next(errorHandler(500, "Failed to fetch user"));
  }
};
