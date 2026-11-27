import type { Request, Response } from "express";
import "dotenv/config";

import { signUpSchema } from "./auth.schemas.js";
import { hashPassword } from "../../lib/bcrypt.js";
import { signToken } from "../../lib/jwt.js";
import { prisma } from "../../lib/prisma.js";
import { BadRequestError } from "../../utils/error.js";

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
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  const token = signToken({ id: user.id });

  const oneDay = 1000 * 60 * 60 * 24;
  res.cookie("token", token, {
    httpOnly: true,
    expires: new Date(Date.now() + oneDay),
    secure: process.env.NODE_ENV === "production",
  });

  res.status(201).json({
    success: true,
    data: user,
  });
};

export const signIn = async (req: Request, res: Response) => {};

export const signOut = async (req: Request, res: Response) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(Date.now()),
    secure: process.env.NODE_ENV === "production",
  });

  res.json({
    success: true,
    message: "Signed out.",
  });
};
