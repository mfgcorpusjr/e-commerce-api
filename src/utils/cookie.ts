import type { Response } from "express";

type SetCookieParams = {
  res: Response;
  key: string;
  value: string;
  exp: Date;
};

export const setCookie = ({ res, key, value, exp }: SetCookieParams) => {
  res.cookie(key, value, {
    httpOnly: true,
    expires: exp,
    secure: process.env.NODE_ENV === "production",
  });
};
