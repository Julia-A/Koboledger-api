import {
  registerUser as registerUserService,
  loginUser as loginUserService
} from "../services/auth.services.js";

// Register a new user
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body ?? {};

  const result = await registerUserService({
    name,
    email,
    password
  });

  return res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result
  });
};

// Log in an existing user
export const loginUser = async (req, res) => {
  const { email, password } = req.body ?? {};

  const result = await loginUserService({
    email,
    password
  });

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: result
  });
};
