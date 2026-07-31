import crypto from "crypto";
import bcrypt from "bcryptjs"; // if you're not already using this for password hashing
import database from "../database/db.js";
import sendEmail from "../utils/sendEmail.js";

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const result = await database.query("SELECT * FROM users WHERE email = $1", [email]);
    const user = result.rows[0];

    if (!user) {
      // Don't reveal whether the email exists — security best practice
      return res.status(200).json({
        success: true,
        message: "If that email is registered, a reset link has been sent.",
      });
    }

    // Generate a raw token (sent to user) and a hashed version (stored in DB)
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expireAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await database.query(
      "UPDATE users SET reset_password_token = $1, reset_password_expire = $2 WHERE id = $3",
      [hashedToken, expireAt, user.id]
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;

    const html = `
      <p>Hello ${user.name || ""},</p>
      <p>You requested a password reset. Click the link below to set a new password:</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>This link expires in 15 minutes. If you didn't request this, ignore this email.</p>
    `;

    await sendEmail({
      to: user.email,
      subject: "Password Reset Request",
      html,
    });

    res.status(200).json({
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    });
  } catch (error) {
    next(error);
  }
};