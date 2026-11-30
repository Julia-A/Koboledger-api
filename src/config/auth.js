import "dotenv/config";

export const jwtSecret = process.env.JWT_SECRET;
export const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1h";

// Check if JWT secret has been configured
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("A secure JWT_SECRET must be configured");
}
