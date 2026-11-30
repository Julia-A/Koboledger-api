import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import { jwtSecret } from "../config/auth.js";

// Authenticate incoming requests
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check if authorization header was provided
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401);
  }

  // Extract access token
  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    // Verify access token
    decoded = jwt.verify(token, jwtSecret, {
      algorithms: ["HS256"]
    });

  } catch (err) {
    throw new AppError("Invalid or expired access token", 401);
  }

  // Check if token contains a user ID
  if (!decoded.sub || typeof decoded.sub !== "string") {
    throw new AppError("Invalid access token", 401);
  }

  // Attach authenticated user information to the request
  req.user = {
    id: decoded.sub
  };

  next();
};
