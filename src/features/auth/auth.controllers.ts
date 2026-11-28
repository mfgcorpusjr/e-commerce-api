import type { Request, Response } from "express";
import "dotenv/config";

import {
  signUpSchema,
  signInSchema,
  updateSchema,
  updatePasswordSchema,
} from "./auth.schemas.js";
import type { AuthenticatedRequest } from "./auth.types.js";
import { hashPassword, comparePassword } from "../../lib/bcrypt.js";
import { signToken } from "../../lib/jwt.js";
import { setCookie } from "../../utils/cookie.js";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError, UnauthorizedError } from "../../utils/error.js";

export const signUp = async (req: Request, res: Response) => {
  const { email, password, name } = signUpSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new BadRequestError("Email already exists.");
  }

  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      role: email === "mcorpus.dev@gmail.com" ? "ADMIN" : "USER",
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  const token = signToken({ id: user.id });

  const oneDay = 1000 * 60 * 60 * 24;
  setCookie({
    res,
    key: "token",
    value: token,
    exp: new Date(Date.now() + oneDay),
  });

  res.status(201).json({
    success: true,
    data: user,
  });
};

export const signIn = async (req: Request, res: Response) => {
  const { email, password } = signInSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  const isValidPassword = await comparePassword(password, user.password);

  if (!isValidPassword) {
    throw new UnauthorizedError("Invalid email or password.");
  }

  const token = signToken({ id: user.id });

  const oneDay = 1000 * 60 * 60 * 24;
  setCookie({
    res,
    key: "token",
    value: token,
    exp: new Date(Date.now() + oneDay),
  });

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
};

export const signOut = async (req: AuthenticatedRequest, res: Response) => {
  setCookie({ res, key: "token", value: "", exp: new Date(Date.now()) });

  res.json({
    success: true,
    message: "Signed out.",
  });
};

export const me = async (req: AuthenticatedRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
    where: {
      id: req.user!.id,
    },
  });

  res.json({
    success: true,
    data: user,
  });
};

export const update = async (req: AuthenticatedRequest, res: Response) => {
  const { email, name } = updateSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
      NOT: {
        id: req.user!.id,
      },
    },
  });

  if (existingUser) {
    throw new BadRequestError("Email already exists.");
  }

  const user = await prisma.user.update({
    data: {
      email,
      name,
    },
    where: {
      id: req.user!.id,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  res.json({
    success: true,
    data: user,
  });
};

export const updatePassword = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { password, newPassword } = updatePasswordSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: {
      id: req.user!.id,
    },
  });

  const isValidPassword = await comparePassword(password, user!.password);

  if (!isValidPassword) {
    throw new BadRequestError("Invalid password.");
  }

  const hashedPassword = await hashPassword(newPassword);

  await prisma.user.update({
    data: {
      password: hashedPassword,
    },
    where: {
      id: req.user!.id,
    },
  });

  res.json({
    success: true,
    message: "Password updated.",
  });
};
