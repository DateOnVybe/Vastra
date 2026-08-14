import jwt from "jsonwebtoken";
import { catchAsyncErrors } from "./catchAsyncError.js";
import ErrorHandler from "./errorMiddleware.js";
import database from "../database/db.js";

export const isAuthenticated = catchAsyncErrors(async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return next(
      new ErrorHandler("Please login to access this resource.", 401)
    );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    const user = await database.query(
      "SELECT * FROM users WHERE id = $1 LIMIT 1",
      [decoded.id]
    );

    if (user.rows.length === 0) {
      return next(new ErrorHandler("User no longer exists.", 401));
    }

    req.user = user.rows[0];

    next();
  } catch (error) {
    console.error("========== AUTH ERROR ==========");
    console.error(error);

    if (error.name === "TokenExpiredError") {
      return next(
        new ErrorHandler(
          "Your session has expired. Please login again.",
          401
        )
      );
    }

    if (error.name === "JsonWebTokenError") {
      return next(
        new ErrorHandler(
          "Invalid authentication token. Please login again.",
          401
        )
      );
    }

    return next(
      new ErrorHandler(
        "Authentication failed. Please login again.",
        401
      )
    );
  }
});

export const authorizedRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(
        new ErrorHandler(
          "Please login to access this resource.",
          401
        )
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Role: ${req.user.role} is not allowed to access this resource.`,
          403
        )
      );
    }

    next();
  };
};