import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { pool } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { jwtSecret, jwtExpiresIn } from "../config/auth.js";

// Register a new user
export const registerUser = async ({ name, email, password }) => {
  // Validate name
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    throw new AppError("Invalid name", 400);
  }

  // Validate email
  if (
    typeof email !== "string" ||
    email.trim().length > 255 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    throw new AppError("Invalid email address", 400);
  }

  // Validate password
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new AppError(
      "Password must contain at least 8 characters and not exceed 72 bytes",
      400
    );
  }

  // Normalize user input
  email = email.trim().toLowerCase();
  name = name.trim();

  // Hash password before storing it
  const hashedPassword = await bcrypt.hash(password, 12);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Create the user
    const userResult = await client.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, hashedPassword]
    );

    const user = userResult.rows[0];

    // Generate a unique wallet ID
    const walletId = randomUUID();

    // Automatically create a wallet for the new user
    const walletResult = await client.query(
      `INSERT INTO wallets (id, user_id)
       VALUES ($1, $2)
       RETURNING *`,
      [walletId, user.id]
    );

    await client.query("COMMIT");

    return {
      user,
      wallet: walletResult.rows[0]
    };

  } catch (err) {
    await client.query("ROLLBACK");

    // Handle duplicate email addresses
    if (
      err.code === "23505" &&
      err.constraint === "users_email_key"
    ) {
      throw new AppError("Email address already registered", 409);
    }

    throw err;

  } finally {
    client.release();
  }
};

// Log in an existing user
export const loginUser = async ({ email, password }) => {
  // Validate input
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new AppError("Invalid email or password", 400);
  }

  email = email.trim().toLowerCase();

  // Retrieve user and associated wallet
  const result = await pool.query(
    `SELECT
        users.id,
        users.name,
        users.email,
        users.password_hash,
        wallets.id AS wallet_id
     FROM users
     INNER JOIN wallets ON users.id = wallets.user_id
     WHERE users.email = $1`,
    [email]
  );

  const user = result.rows[0];

  // Check if user exists
  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  // Compare supplied password with stored password hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // Generate JWT access token
  const accessToken = jwt.sign(
    { sub: user.id },
    jwtSecret,
    {
      algorithm: "HS256",
      expiresIn: jwtExpiresIn
    }
  );

  // Return user information without exposing the password hash
  return {
    accessToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      walletId: user.wallet_id
    }
  };
};
