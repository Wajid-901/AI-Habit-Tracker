import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getFirebaseAuth } from "../config/firebaseAdmin.js";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });

export const register = async (req, res) => {
  try {
    const { name, email, password, timeZone } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    // Check if email already exists
    const exists = await User.findOne({
      email: email.toLowerCase(),
    });

    if (exists) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // Create new user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      avatar: name.charAt(0).toUpperCase(),
      timeZone,
    });

    // Generate JWT
    const token = signToken(user._id);

    res.status(201).json({
      user,
      token,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password, timeZone } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find user
    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    // Check credentials
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.password && user.authProvider === "google") {
      return res.status(401).json({
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    if (!(await user.matchPassword(password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (timeZone) {
      user.timeZone = timeZone;
      await user.save();
    }

    // Generate JWT
    const token = signToken(user._id);

    res.status(200).json({
      user,
      token,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { idToken, timeZone } = req.body;

    if (!idToken) {
      return res.status(400).json({
        message: "Firebase ID token is required",
      });
    }

    const firebaseAuth = getFirebaseAuth();
    if (!firebaseAuth) {
      return res.status(503).json({
        message: "Firebase Google authentication is not configured on the server",
      });
    }

    const decoded = await firebaseAuth.verifyIdToken(idToken);

    if (!decoded.email || !decoded.email_verified) {
      return res.status(401).json({
        message: "Google account email is not verified",
      });
    }

    const email = decoded.email.toLowerCase();
    const displayName = decoded.name?.trim() || email.split("@")[0];

    let user = await User.findOne({ email });

    if (user) {
      let dirty = false;
      if (!user.googleId) {
        user.googleId = decoded.uid;
        dirty = true;
      }
      if (timeZone && user.timeZone !== timeZone) {
        user.timeZone = timeZone;
        dirty = true;
      }
      if (dirty) await user.save();
    } else {
      user = await User.create({
        name: displayName,
        email,
        authProvider: "google",
        googleId: decoded.uid,
        avatar: decoded.picture || displayName.charAt(0).toUpperCase(),
        timeZone,
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      user,
      token,
    });
  } catch (err) {
    console.error("Google auth error:", err);

    if (err.code?.startsWith("auth/")) {
      return res.status(401).json({
        message: "Invalid or expired Google session. Please try again.",
      });
    }

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

export const me = async (req, res) => {
  res.status(200).json({
    user: req.user,
  });
};

export const updateProfile = async (req, res) => {
  try {
    const { name, morningMotivation, timeZone } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined && name.trim() !== "") {
      user.name = name;
      user.avatar = name.charAt(0).toUpperCase();
    }

    if (morningMotivation !== undefined) {
      user.morningMotivation = morningMotivation;
    }

    if (timeZone !== undefined) {
      user.timeZone = timeZone;
    }

    await user.save();

    res.status(200).json({
      user,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
};