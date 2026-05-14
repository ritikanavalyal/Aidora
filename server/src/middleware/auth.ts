import type { Request, RequestHandler } from "express";
import jwt from "jsonwebtoken";

export interface AuthUserPayload {
  id: string;
  email: string;
  name: string;
  role: "NEEDY" | "DONOR" | "ADMIN";
}

export interface AuthenticatedRequest extends Request {
  user: AuthUserPayload;
}

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
};

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  let secret: string;
  try {
    secret = getJwtSecret();
  } catch {
    return res.status(500).json({ message: "Server misconfigured" });
  }

  try {
    const decoded = jwt.verify(token, secret) as AuthUserPayload;
    (req as AuthenticatedRequest).user = decoded;
    return next();
  } catch {
    return res.status(401).json({ message: "Unauthorized" });
  }
};
