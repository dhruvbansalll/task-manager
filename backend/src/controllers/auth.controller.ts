import {
  registerSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
} from "../validators/auth.validator";
import * as authService from "../services/auth.service";
import { catchAsync } from "../utils/catchAsync";

export const register = catchAsync(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const result = await authService.registerUser(input);
  res.status(201).json(result);
});

export const login = catchAsync(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const result = await authService.loginUser(input);
  res.json(result);
});

export const refresh = catchAsync(async (req, res) => {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await authService.refreshAccessToken(refreshToken);
  res.json(result);
});

export const logout = catchAsync(async (req, res) => {
  const { refreshToken } = logoutSchema.parse(req.body);
  await authService.logoutUser(refreshToken);
  res.json({ message: "Logged out successfully" });
});
