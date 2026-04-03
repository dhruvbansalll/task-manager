import bcrypt from "bcryptjs";
import prisma from "../utils/prisma";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiryDate,
} from "../utils/jwt";
import { ConflictError, UnauthorizedError } from "../utils/errors";
import { RegisterInput, LoginInput } from "../validators/auth.validator";

// TODO: clean up expired tokens
async function generateTokenPair(user: { id: string; email: string }) {
  const payload = { userId: user.id, email: user.email };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: getRefreshTokenExpiryDate(),
    },
  });

  return { accessToken, refreshToken };
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new ConflictError("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(input.password, 10);

  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      password: hashedPassword,
    },
  });

  const tokens = await generateTokenPair(user);
  return {
    user: { id: user.id, email: user.email, name: user.name },
    ...tokens,
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.password);
  if (!valid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const tokens = await generateTokenPair(user);
  return {
    user: { id: user.id, email: user.email, name: user.name },
    ...tokens,
  };
}

export async function refreshAccessToken(token: string) {
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored) {
    throw new UnauthorizedError("Invalid refresh token");
  }

  if (new Date() > stored.expiresAt) {
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new UnauthorizedError("Refresh token expired");
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new UnauthorizedError("Invalid refresh token");
  }

  // rotate: kill the old token before issuing a new pair
  await prisma.refreshToken.delete({ where: { id: stored.id } });

  return generateTokenPair({ id: payload.userId, email: payload.email });
}

export async function logoutUser(token: string) {
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (stored) {
    await prisma.refreshToken.delete({ where: { id: stored.id } });
  }
}
